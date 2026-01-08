import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import clientPromise from '@/lib/mongodb';

export async function GET(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // 'exam' or 'subject'
    const year = searchParams.get('year');
    const month = searchParams.get('month');
    const subject = searchParams.get('subject');

    const client = await clientPromise;
    const db = client.db('gulfcertify');
    
    let query: any = {};
    
    if (type === 'exam' && year && month) {
      query = {
        appearances: {
          $elemMatch: {
            year: parseInt(year),
            month: parseInt(month)
          }
        }
      };
    } else if (type === 'subject' && subject) {
      query = { subject };
    } else {
      return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
    }

    const mcqs = await db.collection('mcqs')
      .find(query)
      .sort({ _id: 1 })
      .toArray();

    // Check for duplicates (same question appearing in multiple exams)
    const mcqsWithDuplicates = await Promise.all(
      mcqs.map(async (mcq) => {
        // Get all other appearances of this question from the appearances array
        const allAppearances = mcq.appearances || [];
        
        // Filter out the current exam's appearance if querying by exam
        const otherAppearances = type === 'exam' 
          ? allAppearances.filter((app: any) => 
              !(app.year === parseInt(year!) && app.month === parseInt(month!))
            )
          : allAppearances;

        return {
          _id: mcq._id.toString(),
          question: mcq.question,
          options: mcq.options,
          correctAnswer: mcq.correctOption,
          explanation: mcq.explanation,
          subject: mcq.subject,
          appearances: otherAppearances.map((app: any) => ({
            year: app.year,
            month: app.month,
            subject: mcq.subject
          }))
        };
      })
    );

    // Get user's progress for this practice session
    const progressKey = type === 'exam' 
      ? `exam_${year}_${month}` 
      : `subject_${subject}`;
    
    const progress = await db.collection('progress').findOne({
      userId,
      sessionKey: progressKey
    });

    return NextResponse.json({
      mcqs: mcqsWithDuplicates,
      progress: progress ? {
        currentIndex: progress.currentIndex || 0,
        answers: progress.answers || {},
        score: progress.score || 0,
        completed: progress.completed || false,
        lastUpdated: progress.lastUpdated
      } : null
    });
  } catch (error) {
    console.error('Error fetching practice MCQs:', error);
    return NextResponse.json({ error: 'Failed to fetch MCQs' }, { status: 500 });
  }
}
