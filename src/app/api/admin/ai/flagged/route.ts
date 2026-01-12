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

    // Get all flagged MCQs
    const mcqs = await mcqsCollection
      .find({ flagged: true })
      .sort({ ai_review_date: -1 })
      .limit(100)
      .toArray();

    // Transform MCQs to match expected format
    const transformedMcqs = mcqs.map((mcq: any) => {
      // Convert options array to object format
      const optionsObj: { [key: string]: string } = {};
      if (Array.isArray(mcq.options)) {
        const keys = ['A', 'B', 'C', 'D'];
        mcq.options.forEach((option: string, index: number) => {
          if (option) {
            optionsObj[keys[index]] = option;
          }
        });
      } else {
        // Already in object format
        Object.assign(optionsObj, mcq.options || {});
      }

      // Convert correctOption number to letter
      let correctAnswer = mcq.correctAnswer;
      if (typeof mcq.correctOption === 'number') {
        const keys = ['A', 'B', 'C', 'D'];
        correctAnswer = keys[mcq.correctOption];
      }

      return {
        ...mcq,
        options: optionsObj,
        correctAnswer,
      };
    });

    return NextResponse.json({ mcqs: transformedMcqs });

  } catch (error) {
    console.error('Error fetching flagged MCQs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
