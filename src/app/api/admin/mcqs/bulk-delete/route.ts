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
    const { ids } = body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'MCQ IDs array is required' }, { status: 400 });
    }

    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');

    // Convert string IDs to ObjectIds
    const objectIds = ids.map(id => new ObjectId(id));

    // Delete all MCQs in a single query
    const result = await mcqsCollection.deleteMany({ 
      _id: { $in: objectIds } 
    });

    return NextResponse.json({ 
      success: true,
      deleted: result.deletedCount 
    });
  } catch (error) {
    console.error('Error bulk deleting MCQs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
