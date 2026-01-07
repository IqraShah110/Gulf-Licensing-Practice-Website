import { auth, clerkClient } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { randomUUID } from 'crypto';
import { generateMCQHash, addAppearance, type Appearance } from '@/lib/mcq-utils';

async function verifyAdmin(userId: string) {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  
  return (
    user.primaryEmailAddress?.emailAddress === 'actualshayan@gmail.com' ||
    user.publicMetadata?.role === 'admin'
  );
}

// Helper function to generate unique UUID
async function generateUniqueId(mcqsCollection: any): Promise<string> {
  let attempts = 0;
  const maxAttempts = 10;
  
  while (attempts < maxAttempts) {
    const uuid = randomUUID();
    const existing = await mcqsCollection.findOne({ id: uuid });
    if (!existing) {
      return uuid;
    }
    attempts++;
  }
  
  throw new Error('Failed to generate unique UUID after multiple attempts');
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
    const { question, options, correctOption, explanation, subject, appearances } = body;

    if (!question || !options || correctOption === undefined || !explanation || !subject) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!Array.isArray(options) || options.length < 2 || options.length > 4) {
      return NextResponse.json({ error: 'Options must be an array of 2-4 items' }, { status: 400 });
    }

    if (!appearances || !Array.isArray(appearances) || appearances.length === 0) {
      return NextResponse.json({ error: 'At least one appearance (year/month) is required' }, { status: 400 });
    }

    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');

    // Generate hash signature
    const hash = generateMCQHash(question, options);

    // Check if MCQ with same hash already exists
    const existing = await mcqsCollection.findOne({ hash });

    if (existing) {
      // MCQ already exists, update appearances
      let updatedAppearances = [...existing.appearances];
      
      // Add new appearances if they don't exist
      for (const app of appearances) {
        updatedAppearances = addAppearance(updatedAppearances, app.year, app.month);
      }

      await mcqsCollection.updateOne(
        { hash },
        { 
          $set: { 
            appearances: updatedAppearances,
            updatedAt: new Date()
          } 
        }
      );

      return NextResponse.json({ 
        success: true, 
        message: 'MCQ already exists. Added new appearances.',
        mcq: { ...existing, appearances: updatedAppearances }
      });
    }

    // Generate unique UUID for new MCQ
    const uniqueId = await generateUniqueId(mcqsCollection);

    const newMcq = {
      id: uniqueId,
      question,
      options,
      correctOption: parseInt(correctOption),
      explanation,
      subject,
      appearances: appearances.map((app: any) => ({
        year: parseInt(app.year),
        month: parseInt(app.month)
      })),
      hash,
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
