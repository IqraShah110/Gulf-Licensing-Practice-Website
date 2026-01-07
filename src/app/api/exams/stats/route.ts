import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getDatabase } from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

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

    return NextResponse.json({
      total: totalCount,
      subjects,
      examsByYear
    });
  } catch (error) {
    console.error('Error fetching exam stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
