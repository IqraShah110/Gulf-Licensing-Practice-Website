import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getDatabase } from '@/lib/mongodb';

async function verifyAdmin(userId: string) {
  const { clerkClient } = await import('@clerk/nextjs/server');
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  
  return (
    user.primaryEmailAddress?.emailAddress === 'actualshayan@gmail.com' ||
    user.publicMetadata?.role === 'admin'
  );
}

export async function GET(request: NextRequest) {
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

    const totalCount = await mcqsCollection.countDocuments();

    const subjectCounts = await mcqsCollection.aggregate([
      {
        $group: {
          _id: '$subject',
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    const subjects: Record<string, number> = {};
    subjectCounts.forEach(item => {
      subjects[item._id] = item.count;
    });

    return NextResponse.json({
      total: totalCount,
      subjects
    });
  } catch (error) {
    console.error('Error fetching MCQ stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
