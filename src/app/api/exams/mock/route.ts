import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import clientPromise from '@/lib/mongodb';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db('gulfcertify');
    
    // Subject distribution for mock test
    const distribution = {
      Medicine: 63,
      Surgery: 42,
      Pediatrics: 52,
      Gynae: 53
    };

    const mcqs: any[] = [];

    // Fetch random MCQs for each subject
    for (const [subject, count] of Object.entries(distribution)) {
      const subjectMcqs = await db.collection('mcqs')
        .aggregate([
          { $match: { subject } },
          { $sample: { size: count } }
        ])
        .toArray();
      
      mcqs.push(...subjectMcqs);
    }

    // Shuffle all MCQs
    const shuffled = mcqs.sort(() => Math.random() - 0.5);

    return NextResponse.json({
      mcqs: shuffled.map((mcq, index) => ({
        _id: mcq._id.toString(),
        number: index + 1,
        question: mcq.question,
        options: mcq.options,
        correctAnswer: mcq.correctOption,
        explanation: mcq.explanation,
        subject: mcq.subject
      })),
      totalQuestions: 210,
      duration: 14400, // 4 hours in seconds
      distribution
    });
  } catch (error) {
    console.error('Error generating mock test:', error);
    return NextResponse.json({ error: 'Failed to generate mock test' }, { status: 500 });
  }
}
