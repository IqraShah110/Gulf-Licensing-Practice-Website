import { auth, clerkClient } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { generateMCQHash } from '@/lib/mcq-utils';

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
    const { mcqIds } = body;

    if (!mcqIds || !Array.isArray(mcqIds) || mcqIds.length === 0) {
      return NextResponse.json({ error: 'Invalid mcqIds' }, { status: 400 });
    }

    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');
    const logsCollection = db.collection('ai_ops_logs');
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const userEmail = user.primaryEmailAddress?.emailAddress || 'Unknown';

    // Fetch all MCQs with EDIT action
    const mcqs = await mcqsCollection
      .find({
        _id: { $in: mcqIds.map((id: string) => new ObjectId(id)) },
        aiSuggestedAction: 'EDIT',
      })
      .toArray();

    if (mcqs.length === 0) {
      return NextResponse.json({ error: 'No EDIT MCQs found' }, { status: 404 });
    }

    const bulkOps = [];
    const logs = [];
    const seenHashes = new Set<string>();

    for (const mcq of mcqs) {
      const updates: any = {
        flagged: false,
        reviewed: true,
        review_date: new Date(),
        reviewed_by: userEmail,
      };

      let hasChanges = false;
      const changes: string[] = [];

      // Apply subject change
      if (mcq.aiSuggestedSubject && mcq.aiSuggestedSubject !== mcq.subject) {
        updates.subject = mcq.aiSuggestedSubject;
        changes.push(`subject: ${mcq.subject} → ${mcq.aiSuggestedSubject}`);
        hasChanges = true;
      }

      // Apply question change
      if (mcq.aiSuggestedQuestion && mcq.aiSuggestedQuestion !== mcq.question) {
        updates.question = mcq.aiSuggestedQuestion;
        changes.push('question improved');
        hasChanges = true;
      }

      // Apply options change
      if (mcq.aiSuggestedOptions) {
        const optionsArray = ['A', 'B', 'C', 'D']
          .map((key) => mcq.aiSuggestedOptions[key] || '')
          .filter((opt) => opt);
        
        if (optionsArray.length === 4) {
          updates.options = optionsArray;
          changes.push('options improved');
          hasChanges = true;
        }
      }

      // Regenerate hash if question or options changed
      if (updates.question || updates.options) {
        const finalQuestion = updates.question || mcq.question;
        const finalOptions = updates.options || mcq.options;
        const newHash = generateMCQHash(finalQuestion, finalOptions);
        
        // Check if this hash already exists in the database or in current batch
        if (seenHashes.has(newHash)) {
          console.warn(`Skipping MCQ ${mcq.id} - duplicate hash detected: ${newHash}`);
          continue;
        }
        
        const existingWithHash = await mcqsCollection.findOne({ 
          hash: newHash,
          _id: { $ne: mcq._id } 
        });
        
        if (existingWithHash) {
          console.warn(`Skipping MCQ ${mcq.id} - hash collision with existing MCQ ${existingWithHash.id}`);
          continue;
        }
        
        updates.hash = newHash;
        seenHashes.add(newHash);
      }

      // Clear AI suggestion fields
      updates.aiSuggestedAction = null;
      updates.aiSuggestedSubject = null;
      updates.aiSuggestedQuestion = null;
      updates.aiSuggestedOptions = null;
      updates.flagReason = null;
      updates.aiRemarks = null;
      updates.last_updated = new Date();
      updates.updated_by = userEmail;

      if (hasChanges) {
        bulkOps.push({
          updateOne: {
            filter: { _id: mcq._id },
            update: { $set: updates },
          },
        });

        logs.push({
          action: 'bulk_accept_edit',
          mcqId: mcq.id,
          changes: changes.join(', '),
          performedBy: userEmail,
          timestamp: new Date(),
        });
      }
    }

    if (bulkOps.length > 0) {
      await mcqsCollection.bulkWrite(bulkOps, { ordered: false });
    }

    if (logs.length > 0) {
      await logsCollection.insertMany(logs);
    }

    return NextResponse.json({
      success: true,
      updated: bulkOps.length,
      skipped: mcqs.length - bulkOps.length,
      message: `Successfully updated ${bulkOps.length} MCQs${mcqs.length - bulkOps.length > 0 ? `, skipped ${mcqs.length - bulkOps.length} due to hash collisions` : ''}`,
    });
  } catch (error) {
    console.error('Error bulk accepting edits:', error);
    return NextResponse.json(
      { error: 'Failed to bulk accept edits' },
      { status: 500 }
    );
  }
}
