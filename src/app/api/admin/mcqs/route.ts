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

export async function GET(request: NextRequest) {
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

    const searchParams = request.nextUrl.searchParams;
    const searchQuery = searchParams.get('search');

    let query = {};
    if (searchQuery) {
      query = {
        $or: [
          { question: { $regex: searchQuery, $options: 'i' } },
          { subject: { $regex: searchQuery, $options: 'i' } },
          { explanation: { $regex: searchQuery, $options: 'i' } },
        ]
      };
    }

    const mcqs = await mcqsCollection
      .find(query)
      .sort({ id: -1 })
      .limit(250)
      .project({
        _id: 1,
        id: 1,
        question: 1,
        subject: 1,
        appearances: 1,
        year: 1,
        month: 1
      })
      .toArray();

    return NextResponse.json({ mcqs });
  } catch (error) {
    console.error('Error fetching MCQs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
