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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin = await verifyAdmin(userId);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await params;
    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');

    const mcq = await mcqsCollection.findOne({ _id: new ObjectId(id) });

    if (!mcq) {
      return NextResponse.json({ error: 'MCQ not found' }, { status: 404 });
    }

    return NextResponse.json({ mcq });
  } catch (error) {
    console.error('Error fetching MCQ:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
