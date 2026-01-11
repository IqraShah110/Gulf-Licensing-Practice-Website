import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import clientPromise from '@/lib/mongodb';
import { rateLimit, getClientIdentifier, throttle } from '@/lib/rate-limit';
import { isSuspiciousUserAgent, isHeadlessBrowser, addRandomDelay } from '@/lib/bot-protection';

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

    // Rate limiting to prevent abuse
    const clientId = getClientIdentifier(request);
    const rateLimitResult = rateLimit(clientId, {
      windowMs: 60 * 1000, // 1 minute
      maxRequests: 5, // Only 5 mock tests per minute (they're expensive)
      suspiciousThreshold: 3,
    });

    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many mock test requests. Please wait before starting a new test.' },
        { 
          status: 429,
          headers: {
            'Retry-After': String(Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)),
          }
        }
      );
    }

    // Throttle to prevent rapid sequential requests (bot pattern)
    const throttled = throttle(`mock-${clientId}`, 3000); // Min 3 seconds between requests
    if (!throttled) {
      return NextResponse.json(
        { error: 'Please wait a moment before generating another mock test.' },
        { status: 429 }
      );
    }

    // Add random delay
    await addRandomDelay(100, 300);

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
