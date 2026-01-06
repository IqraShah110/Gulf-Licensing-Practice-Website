import { auth, clerkClient } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';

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
    const { question, options, correctOption, explanation, subject, year, month } = body;

    if (!question || !options || correctOption === undefined || !explanation || !subject || !year || !month) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!Array.isArray(options) || options.length < 2 || options.length > 4) {
      return NextResponse.json({ error: 'Options must be an array of 2-4 items' }, { status: 400 });
    }

    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');

    // Get the next ID
    const lastMcq = await mcqsCollection.findOne({}, { sort: { id: -1 } });
    const nextId = lastMcq ? (lastMcq.id || 0) + 1 : 1;

    const newMcq = {
      id: nextId,
      question,
      options,
      correctOption: parseInt(correctOption),
      explanation,
      subject,
      year: parseInt(year),
      month: parseInt(month),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await mcqsCollection.insertOne(newMcq);

    return NextResponse.json({ success: true, mcq: newMcq });
  } catch (error) {
    console.error('Error creating MCQ:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
