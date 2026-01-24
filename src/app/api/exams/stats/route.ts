import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getDatabase } from '@/lib/mongodb';
import { rateLimit, getClientIdentifier } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const clientId = getClientIdentifier(request);
    const rateLimitResult = rateLimit(clientId, {
      windowMs: 60 * 1000,
      maxRequests: 30,
      suspiciousThreshold: 15,
    });

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429 }
      );
    }

    const { userId } = await auth();
    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');

    // Get total count
    const totalCount = await mcqsCollection.countDocuments();

    // Get count by subject
    const subjectCounts = await mcqsCollection.aggregate([
      {
        $group: {
          _id: '$subject',
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    const subjects = {
      Medicine: 0,
      Surgery: 0,
      Pediatrics: 0,
      Gynae: 0
    };

    subjectCounts.forEach(item => {
      if (item._id in subjects) {
        subjects[item._id as keyof typeof subjects] = item.count;
      }
    });

    // Get available exams (year/month combinations)
    const exams = await mcqsCollection.aggregate([
      { $unwind: '$appearances' },
      {
        $group: {
          _id: {
            year: '$appearances.year',
            month: '$appearances.month'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } }
    ]).toArray();

    const examsByYear: Record<number, Array<{ month: number; count: number }>> = {};
    
    exams.forEach(exam => {
      const year = exam._id.year;
      const month = exam._id.month;
      const count = exam.count;
      
      if (!examsByYear[year]) {
        examsByYear[year] = [];
      }
      examsByYear[year].push({ month, count });
    });

    // Pull in-progress sessions for this user (only if logged in)
    const examProgress: Record<string, { answered: number; total: number; completed: boolean }> = {};
    const subjectProgress: Record<string, { answered: number; total: number; completed: boolean }> = {};

    if (userId) {
      const progressCollection = db.collection('progress');
      const progressDocs = await progressCollection.find({ userId }).project({ sessionKey: 1, answers: 1, completed: 1 }).toArray();

      progressDocs.forEach(doc => {
        const key: string | undefined = (doc as any).sessionKey;
        if (!key) return;
        const answered = Object.keys((doc as any).answers || {}).length;
        if (answered === 0) return;
        const completed = (doc as any).completed || false;

        if (key.startsWith('exam_')) {
          examProgress[key] = { answered, total: 0, completed };
        } else if (key.startsWith('subject_')) {
          subjectProgress[key] = { answered, total: 0, completed };
        }
      });
    }

    return NextResponse.json({
      total: totalCount,
      subjects,
      examsByYear,
      progress: { examProgress, subjectProgress }
    });
  } catch (error) {
    console.error('Error fetching exam stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
