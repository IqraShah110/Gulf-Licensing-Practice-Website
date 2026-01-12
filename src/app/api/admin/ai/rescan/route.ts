import { auth, clerkClient } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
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

export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { mcqId } = body;

    if (!mcqId) {
      return NextResponse.json({ error: 'MCQ ID is required' }, { status: 400 });
    }

    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');

    // Get the MCQ
    const mcq = await mcqsCollection.findOne({ _id: new ObjectId(mcqId) });
    if (!mcq) {
      return NextResponse.json({ error: 'MCQ not found' }, { status: 404 });
    }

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

    // Initialize Gemini AI
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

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
      return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
    }

    const shouldFlag = !aiResponse.isComplete || 
                      aiResponse.isMixed ||
                      (aiResponse.correctSubject !== mcq.subject && aiResponse.confidence > 70);

    const updateDoc: any = {
      ai_reviewed: true,
      ai_review_date: new Date(),
      ai_confidence: aiResponse.confidence,
    };

    if (shouldFlag) {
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
      // Clear previous AI suggestions if no longer flagged
      updateDoc.aiSuggestedAction = null;
      updateDoc.aiSuggestedSubject = null;
      updateDoc.aiSplitQuestions = null;
      updateDoc.flagReason = null;
    }

    // Update the MCQ
    await mcqsCollection.updateOne(
      { _id: new ObjectId(mcqId) },
      { $set: updateDoc }
    );

    // Get updated MCQ
    const updatedMCQ = await mcqsCollection.findOne({ _id: new ObjectId(mcqId) });

    // Transform MCQ to match expected format
    const optionsObj: { [key: string]: string } = {};
    if (Array.isArray(updatedMCQ?.options)) {
      const keys = ['A', 'B', 'C', 'D'];
      updatedMCQ.options.forEach((option: string, index: number) => {
        if (option) {
          optionsObj[keys[index]] = option;
        }
      });
    } else {
      Object.assign(optionsObj, updatedMCQ?.options || {});
    }

    let correctAnswer = updatedMCQ?.correctAnswer;
    if (typeof updatedMCQ?.correctOption === 'number') {
      const keys = ['A', 'B', 'C', 'D'];
      correctAnswer = keys[updatedMCQ.correctOption];
    }

    const transformedMCQ = {
      ...updatedMCQ,
      options: optionsObj,
      correctAnswer,
    };

    return NextResponse.json({
      success: true,
      mcq: transformedMCQ,
      stillFlagged: shouldFlag,
    });

  } catch (error) {
    console.error('Error rescanning MCQ:', error);
    return NextResponse.json({ error: 'Failed to rescan MCQ' }, { status: 500 });
  }
}
