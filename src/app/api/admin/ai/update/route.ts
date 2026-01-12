import { auth, clerkClient } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

async function verifyAdmin(userId: string) {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  
  return (
    user.primaryEmailAddress?.emailAddress === 'actualshayan@gmail.com' ||
    user.publicMetadata?.role === 'admin'
  );
}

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

    const body = await request.json();
    const { mcqId, updates, action } = body;

    if (!mcqId) {
      return NextResponse.json({ error: 'MCQ ID is required' }, { status: 400 });
    }

    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');
    const logsCollection = db.collection('ai_ops_logs');

    // Get the MCQ before any changes for logging
    const originalMCQ = await mcqsCollection.findOne({ _id: new ObjectId(mcqId) });
    if (!originalMCQ) {
      return NextResponse.json({ error: 'MCQ not found' }, { status: 404 });
    }

    // Get user details for logging
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const userEmail = user.primaryEmailAddress?.emailAddress;

    // Handle delete action
    if (action === 'delete') {
      await mcqsCollection.deleteOne({ _id: new ObjectId(mcqId) });
      
      // Log deletion
      await logsCollection.insertOne({
        action: 'delete',
        mcqId: originalMCQ.id,
        question: originalMCQ.question,
        aiSuggestedAction: originalMCQ.aiSuggestedAction,
        flagReason: originalMCQ.flagReason,
        performedBy: userEmail,
        timestamp: new Date(),
      });

      return NextResponse.json({ 
        success: true, 
        message: 'MCQ deleted successfully' 
      });
    }

    // Handle update action
    const updateDoc: any = { ...updates };
    
    // Add metadata
    updateDoc.last_updated = new Date();
    updateDoc.updated_by = userId;

    // If resolving flag, clear AI suggestion fields
    if (updates.flagged === false) {
      updateDoc.aiSuggestedSubject = null;
      updateDoc.aiSuggestedAction = null;
      updateDoc.aiSplitQuestions = null;
      updateDoc.reviewed = true;
      updateDoc.review_date = new Date();
    }

    const result = await mcqsCollection.updateOne(
      { _id: new ObjectId(mcqId) },
      { $set: updateDoc }
    );

    // Log the update
    const logAction = updates.subject && updates.subject !== originalMCQ.subject 
      ? 'subject_change' 
      : 'resolve_flag';

    await logsCollection.insertOne({
      action: logAction,
      mcqId: originalMCQ.id,
      question: originalMCQ.question,
      changes: {
        before: {
          subject: originalMCQ.subject,
          flagged: originalMCQ.flagged,
        },
        after: {
          subject: updateDoc.subject || originalMCQ.subject,
          flagged: updateDoc.flagged,
        }
      },
      aiSuggestedAction: originalMCQ.aiSuggestedAction,
      performedBy: userEmail,
      timestamp: new Date(),
    });

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'MCQ not found' }, { status: 404 });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'MCQ updated successfully',
      modified: result.modifiedCount
    });

  } catch (error) {
    console.error('Error updating MCQ:', error);
    return NextResponse.json({ 
      error: 'Failed to update MCQ',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
