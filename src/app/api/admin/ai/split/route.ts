import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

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

    // Generate unique IDs for new MCQs
    const existingMCQs = await mcqsCollection.find({}, { projection: { id: 1 } }).toArray();
    const existingIds = new Set(existingMCQs.map((mcq: any) => mcq.id));
    
    let maxId = Math.max(...Array.from(existingIds as Set<number>));
    
    // Prepare new MCQs
    const newMCQs = splitQuestions.map((q: any) => {
      maxId++;
      while (existingIds.has(maxId)) {
        maxId++;
      }
      existingIds.add(maxId);

      return {
        id: maxId,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        subject: q.subject,
        examYear: originalMCQ.examYear,
        examMonth: originalMCQ.examMonth,
        appearances: originalMCQ.appearances || [],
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
    return NextResponse.json({ error: 'Failed to split MCQ' }, { status: 500 });
  }
}
