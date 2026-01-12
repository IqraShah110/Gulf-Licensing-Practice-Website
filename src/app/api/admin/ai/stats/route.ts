import { auth, clerkClient } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';

async function verifyAdmin(userId: string) {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  
  return (
    user.primaryEmailAddress?.emailAddress === 'actualshayan@gmail.com' ||
    user.publicMetadata?.role === 'admin'
  );
}

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin = await verifyAdmin(userId);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');

    // Get total count
    const total = await mcqsCollection.countDocuments();

    // Get AI reviewed count
    const aiReviewed = await mcqsCollection.countDocuments({
      ai_reviewed: true
    });

    // Get human reviewed count
    const humanReviewed = await mcqsCollection.countDocuments({
      reviewed: true
    });

    // Get not reviewed count (neither AI nor human)
    const notReviewed = await mcqsCollection.countDocuments({
      ai_reviewed: { $ne: true },
      reviewed: { $ne: true }
    });

    // Get flagged count
    const flagged = await mcqsCollection.countDocuments({
      flagged: true
    });

    // Get logs data
    const logsCollection = db.collection('ai_ops_logs');
    
    // Get recent logs (last 100)
    const logs = await logsCollection
      .find({})
      .sort({ timestamp: -1 })
      .limit(100)
      .toArray();

    // Get summary stats
    const logStats = await logsCollection.aggregate([
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    const logSummary = logStats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      total,
      aiReviewed,
      humanReviewed,
      notReviewed,
      flagged,
      logs,
      logSummary: {
        deleted: logSummary.delete || 0,
        subjectChanged: logSummary.subject_change || 0,
        resolved: logSummary.resolve_flag || 0,
        split: logSummary.split || 0,
        total: logs.length
      }
    });

  } catch (error) {
    console.error('Error fetching AI stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
