import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { generateMCQHash } from '@/lib/mcq-utils';

// Admin verification function
async function verifyAdmin(request: NextRequest) {
  try {
    const { currentUser } = await import('@clerk/nextjs/server');
    const user = await currentUser();
    
    if (!user) {
      return null;
    }

    // Check if user is admin
    const isAdmin = user.emailAddresses[0]?.emailAddress === 'actualshayan@gmail.com' || 
                    user.publicMetadata?.role === 'admin';
    
    return isAdmin ? user : null;
  } catch (error) {
    console.error('Error verifying admin:', error);
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verify admin
    const user = await verifyAdmin(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { originalMcqId, splitQuestions } = body;

    if (!originalMcqId || !splitQuestions || !Array.isArray(splitQuestions)) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');
    const logsCollection = db.collection('ai_ops_logs');

    // Get original MCQ
    const originalMCQ = await mcqsCollection.findOne({ _id: new ObjectId(originalMcqId) });
    if (!originalMCQ) {
      return NextResponse.json({ error: 'Original MCQ not found' }, { status: 404 });
    }

    // Determine the current max numeric ID safely (handles string IDs too)
    const maxIdAgg = await mcqsCollection
      .aggregate([
        {
          $project: {
            idNum: {
              $convert: {
                input: '$id',
                to: 'int',
                onError: null,
                onNull: null,
              },
            },
          },
        },
        { $group: { _id: null, maxId: { $max: '$idNum' } } },
      ])
      .toArray();

    const maxIdFromDb = maxIdAgg?.[0]?.maxId;
    const baseId = typeof maxIdFromDb === 'number' && Number.isFinite(maxIdFromDb) ? maxIdFromDb : 0;

    // Prepare new MCQs (store in DB format: options array + correctOption index)
    const letters = ['A', 'B', 'C', 'D'] as const;
    const newMCQs = splitQuestions.map((q: any, idx: number) => {
      const question = typeof q?.question === 'string' ? q.question.trim() : '';
      const subject = typeof q?.subject === 'string' ? q.subject.trim() : '';
      const explanation = typeof q?.explanation === 'string' ? q.explanation.trim() : '';
      const correctAnswer = typeof q?.correctAnswer === 'string' ? q.correctAnswer.trim() : '';

      const optionsArray = letters.map((key) => String(q?.options?.[key] ?? '').trim());
      const correctOptionIndex = letters.indexOf(correctAnswer as any);

      if (!question || !subject || correctOptionIndex === -1 || optionsArray.some((o) => !o)) {
        throw new Error('Invalid split question payload');
      }

      const hash = generateMCQHash(question, optionsArray);

      return {
        id: baseId + idx + 1,
        question,
        options: optionsArray,
        correctOption: correctOptionIndex,
        explanation,
        subject,
        examYear: originalMCQ.examYear,
        examMonth: originalMCQ.examMonth,
        appearances: originalMCQ.appearances || [],
        hash,
        ai_reviewed: true,
        ai_review_date: new Date(),
        flagged: false,
        createdBy: 'ai_split',
        createdAt: new Date(),
      };
    });

    // Insert new MCQs
    await mcqsCollection.insertMany(newMCQs);

    // Delete original MCQ
    await mcqsCollection.deleteOne({ _id: new ObjectId(originalMcqId) });

    // Log the operation
    await logsCollection.insertOne({
      action: 'split',
      originalMcqId: originalMcqId,
      originalQuestion: originalMCQ.question,
      splitCount: newMCQs.length,
      newMcqIds: newMCQs.map(m => m.id),
      performedBy: user.emailAddresses[0]?.emailAddress,
      timestamp: new Date(),
    });

    return NextResponse.json({ 
      success: true, 
      created: newMCQs.length,
      newIds: newMCQs.map(m => m.id)
    });

  } catch (error) {
    console.error('Error splitting MCQ:', error);
    const message = error instanceof Error ? error.message : 'Failed to split MCQ';
    const status = message === 'Invalid split question payload' ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
