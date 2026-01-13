import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import clientPromise from '@/lib/mongodb';
import { rateLimit, getClientIdentifier } from '@/lib/rate-limit';
import { isSuspiciousUserAgent, isHeadlessBrowser, addRandomDelay, shuffleArray } from '@/lib/bot-protection';

export async function GET(request: Request) {
  try {
    // Detect and block obvious bots
    const userAgent = request.headers.get('user-agent');
    if (isSuspiciousUserAgent(userAgent) || isHeadlessBrowser(request)) {
      return NextResponse.json(
        { error: 'Access denied. Please use a web browser.' },
        { status: 403 }
      );
    }

    // Rate limiting to prevent bot scraping
    const clientId = getClientIdentifier(request);
    const rateLimitResult = rateLimit(clientId, {
      windowMs: 60 * 1000, // 1 minute
      maxRequests: 15, // 15 requests per minute
      suspiciousThreshold: 8,
    });

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please slow down.' },
        { 
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)),
            'X-RateLimit-Remaining': String(rateLimitResult.remaining),
          }
        }
      );
    }

    // Add delay for suspicious activity (potential bot)
    if (rateLimitResult.suspicious) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second delay
    } else {
      // Add small random delay to make automated scraping harder
      await addRandomDelay(50, 200);
    }

    const { userId } = await auth();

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

    let mcqs = await db.collection('mcqs')
      .find(query)
      .sort({ _id: 1 })
      .toArray();

    // For subject-wise practice, shuffle MCQs randomly to mix questions from different exam dates
    if (type === 'subject') {
      mcqs = shuffleArray(mcqs);
    }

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

    // Get user's progress for this practice session only if logged in
    let progress = null;
    if (userId) {
      const progressKey = type === 'exam' 
        ? `exam_${year}_${month}` 
        : `subject_${subject}`;
      
      const userProgress = await db.collection('progress').findOne({
        userId,
        sessionKey: progressKey
      });

      if (userProgress) {
        progress = {
          currentIndex: userProgress.currentIndex || 0,
          answers: userProgress.answers || {},
          score: userProgress.score || 0,
          completed: userProgress.completed || false,
          lastUpdated: userProgress.lastUpdated
        };
      }
    }

    return NextResponse.json({
      mcqs: mcqsWithDuplicates,
      progress
    });
  } catch (error) {
    console.error('Error fetching practice MCQs:', error);
    return NextResponse.json({ error: 'Failed to fetch MCQs' }, { status: 500 });
  }
}
