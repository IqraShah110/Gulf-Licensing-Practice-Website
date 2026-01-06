import { auth, clerkClient } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';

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

    const client = await clerkClient();

    const searchParams = request.nextUrl.searchParams;
    const searchQuery = searchParams.get('search');

    let users;
    if (searchQuery) {
      users = await client.users.getUserList({
        query: searchQuery,
        limit: 10,
      });
    } else {
      users = await client.users.getUserList({
        limit: 10,
      });
    }

    return NextResponse.json({ 
      users: users.data.map(user => ({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        primaryEmailAddress: user.primaryEmailAddress,
        publicMetadata: user.publicMetadata,
        createdAt: user.createdAt,
      }))
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
