import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import clientPromise from '@/lib/mongodb';

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    
    // If not authenticated, just return success (client uses localStorage)
    if (!userId) {
      return NextResponse.json({ success: true });
    }

    const body = await request.json();
    const { sessionKey, currentIndex, answers, score, completed } = body;

    const client = await clientPromise;
    const db = client.db('gulfcertify');

    await db.collection('progress').updateOne(
      { userId, sessionKey },
      {
        $set: {
          currentIndex,
          answers,
          score,
          completed,
          lastUpdated: new Date()
        }
      },
      { upsert: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving progress:', error);
    return NextResponse.json({ error: 'Failed to save progress' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { userId } = await auth();
    
    // If not authenticated, just return success (client uses localStorage)
    if (!userId) {
      return NextResponse.json({ success: true });
    }

    const { searchParams } = new URL(request.url);
    const sessionKey = searchParams.get('sessionKey');

    if (!sessionKey) {
      return NextResponse.json({ error: 'Session key required' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db('gulfcertify');

    await db.collection('progress').deleteOne({ userId, sessionKey });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting progress:', error);
    return NextResponse.json({ error: 'Failed to delete progress' }, { status: 500 });
  }
}
