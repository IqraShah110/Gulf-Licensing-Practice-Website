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
    const { _id, question, options, correctOption, explanation, subject, year, month } = body;

    if (!_id) {
      return NextResponse.json({ error: 'MCQ ID is required' }, { status: 400 });
    }

    if (!question || !options || correctOption === undefined || !explanation || !subject || !year || !month) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!Array.isArray(options) || options.length < 2 || options.length > 4) {
      return NextResponse.json({ error: 'Options must be an array of 2-4 items' }, { status: 400 });
    }

    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');

    const updateData = {
      question,
      options,
      correctOption: parseInt(correctOption),
      explanation,
      subject,
      year: parseInt(year),
      month: parseInt(month),
      updatedAt: new Date(),
    };

    const result = await mcqsCollection.updateOne(
      { _id: new ObjectId(_id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'MCQ not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating MCQ:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
