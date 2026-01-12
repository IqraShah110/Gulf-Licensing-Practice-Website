import { auth, clerkClient } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { GoogleGenAI } from '@google/genai';

async function verifyAdmin(userId: string) {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  
  return (
    user.primaryEmailAddress?.emailAddress === 'actualshayan@gmail.com' ||
    user.publicMetadata?.role === 'admin'
  );
}

const SUBJECTS = ['Medicine', 'Surgery', 'Pediatrics', 'Gynae'];

export async function POST() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin = await verifyAdmin(userId);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 });
    }

    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');

    // Fetch 30 MCQs that haven't been AI reviewed and aren't currently being scanned
    const mcqs = await mcqsCollection
      .find({ 
        $and: [
          {
            $or: [
              { ai_reviewed: { $exists: false } },
              { ai_reviewed: false }
            ]
          },
          {
            $or: [
              { scanning: { $exists: false } },
              { scanning: false }
            ]
          }
        ]
      })
      .limit(30)
      .toArray();

    if (mcqs.length === 0) {
      return NextResponse.json({ 
        message: 'No MCQs to scan', 
        scanned: 0, 
        flagged: 0 
      });
    }

    // Mark MCQs as being scanned to prevent concurrent processing
    const mcqIds = mcqs.map(m => m._id);
    await mcqsCollection.updateMany(
      { _id: { $in: mcqIds } },
      { 
        $set: { 
          scanning: true,
          scanning_started: new Date()
        } 
      }
    );

    // Initialize Gemini AI
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    let totalFlagged = 0;
    const bulkOps = [];

    for (const mcq of mcqs) {
      try {
        // Prepare MCQ data for AI
        const mcqText = `
Question ID: ${mcq.id}
Current Subject: ${mcq.subject}
Question: ${mcq.question}
Options:
${Object.entries(mcq.options || {}).map(([key, value]) => `${key}) ${value}`).join('\n')}
Correct Answer: ${mcq.correctAnswer}
Explanation: ${mcq.explanation || 'N/A'}
        `.trim();

        const prompt = `You are a medical education expert reviewing multiple-choice questions for Gulf Medical License exams.

Available subjects: Medicine, Surgery, Pediatrics, Gynae

Analyze this MCQ and determine if it contains multiple questions mixed together.

Provide a JSON response with:
1. "isMixed": boolean - Does this contain multiple distinct questions?
2. "isComplete": boolean - Is the question(s) complete and understandable without additional context/images?
3. "correctSubject": string - The most appropriate subject from the list above
4. "confidence": number - Your confidence (0-100)
5. "flagReason": string - If incomplete/mixed, explain in ONE sentence (max 80 chars)
6. "remarks": string - Additional observations in ONE sentence (max 80 chars)
7. "splitQuestions": array (ONLY if isMixed=true) - Array of separate questions with:
   - "question": string
   - "options": object with keys A, B, C, D
   - "correctAnswer": string (A, B, C, or D)
   - "explanation": string
   - "subject": string

MCQ to analyze:
${mcqText}

Respond ONLY with valid JSON, no markdown formatting.`;

        const config = {
          temperature: 0,
          thinkingConfig: {
            thinkingBudget: 0,
          },
        };

        const model = 'gemini-flash-latest';
        const contents = [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ];

        const response = await ai.models.generateContentStream({
          model,
          config,
          contents,
        });

        let aiResponse;
        try {
          let fullText = '';
          for await (const chunk of response) {
            if (chunk.text) {
              fullText += chunk.text;
            }
          }
          
          // Remove markdown code blocks if present
          const cleanedText = fullText.trim()
            .replace(/^```json\s*/i, '')
            .replace(/^```\s*/i, '')
            .replace(/\s*```$/i, '');
          aiResponse = JSON.parse(cleanedText);
        } catch (parseError) {
          console.error('Failed to parse AI response:', parseError);
          // Mark as reviewed but don't flag, remove scanning status
          bulkOps.push({
            updateOne: {
              filter: { _id: mcq._id },
              update: { 
                $set: { 
                  ai_reviewed: true,
                  ai_review_date: new Date(),
                  scanning: false,
                  scanning_started: null
                }
              }
            }
          });
          continue;
        }

        const shouldFlag = !aiResponse.isComplete || 
                          aiResponse.isMixed ||
                          (aiResponse.correctSubject !== mcq.subject && aiResponse.confidence > 70);

        const updateDoc: any = {
          ai_reviewed: true,
          ai_review_date: new Date(),
          ai_confidence: aiResponse.confidence,
          scanning: false,
          scanning_started: null,
        };

        if (shouldFlag) {
          totalFlagged++;
          updateDoc.flagged = true;
          
          if (aiResponse.isMixed && aiResponse.splitQuestions && aiResponse.splitQuestions.length > 1) {
            updateDoc.flagReason = `Contains ${aiResponse.splitQuestions.length} mixed questions`;
            updateDoc.aiSuggestedAction = 'SPLIT';
            updateDoc.aiSplitQuestions = aiResponse.splitQuestions;
            updateDoc.aiRemarks = aiResponse.remarks;
          } else if (!aiResponse.isComplete) {
            updateDoc.flagReason = aiResponse.flagReason || 'Question appears incomplete';
            updateDoc.aiSuggestedAction = 'DELETE';
            updateDoc.aiRemarks = aiResponse.remarks;
          } else {
            updateDoc.flagReason = 'Subject classification mismatch';
            updateDoc.aiSuggestedSubject = aiResponse.correctSubject;
            updateDoc.aiSuggestedAction = 'EDIT';
            updateDoc.aiRemarks = aiResponse.remarks;
          }
        } else {
          updateDoc.flagged = false;
          updateDoc.aiRemarks = aiResponse.remarks;
        }

        bulkOps.push({
          updateOne: {
            filter: { _id: mcq._id },
            update: { $set: updateDoc }
          }
        });

      } catch (aiError) {
        console.error(`Error processing MCQ ${mcq.id}:`, aiError);
        // Mark as reviewed even if processing failed, remove scanning status
        bulkOps.push({
          updateOne: {
            filter: { _id: mcq._id },
            update: { 
              $set: { 
                ai_reviewed: true,
                ai_review_date: new Date(),
                ai_error: true,
                scanning: false,
                scanning_started: null
              }
            }
          }
        });
      }
    }

    // Execute bulk operations
    if (bulkOps.length > 0) {
      await mcqsCollection.bulkWrite(bulkOps);
    }

    // Get updated stats to return in response
    const [
      total,
      aiReviewed,
      humanReviewed,
      notReviewed,
      flagged
    ] = await Promise.all([
      mcqsCollection.countDocuments({}),
      mcqsCollection.countDocuments({ ai_reviewed: true }),
      mcqsCollection.countDocuments({ reviewed: true }),
      mcqsCollection.countDocuments({ 
        $and: [
          { $or: [{ ai_reviewed: { $exists: false } }, { ai_reviewed: { $ne: true } }] },
          { $or: [{ reviewed: { $exists: false } }, { reviewed: { $ne: true } }] }
        ]
      }),
      mcqsCollection.countDocuments({ flagged: true })
    ]);

    return NextResponse.json({
      success: true,
      scanned: mcqs.length,
      flagged: totalFlagged,
      message: `Scanned ${mcqs.length} MCQs, ${totalFlagged} flagged for review`,
      stats: {
        total,
        aiReviewed,
        humanReviewed,
        notReviewed,
        flagged
      }
    });

  } catch (error) {
    console.error('Error in AI scan:', error);
    
    // If there was an error, remove scanning status from all MCQs that might have been marked
    try {
      const db = await getDatabase();
      const mcqsCollection = db.collection('mcqs');
      await mcqsCollection.updateMany(
        { scanning: true },
        { 
          $set: { 
            scanning: false,
            scanning_started: null
          } 
        }
      );
    } catch (cleanupError) {
      console.error('Error cleaning up scanning status:', cleanupError);
    }
    
    return NextResponse.json({ 
      error: 'Failed to scan MCQs',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
