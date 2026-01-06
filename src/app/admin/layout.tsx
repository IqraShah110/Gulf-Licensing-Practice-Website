import { auth, clerkClient } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect('/login');
  }

  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  
  const isAdmin = 
    user.primaryEmailAddress?.emailAddress === 'actualshayan@gmail.com' ||
    user.publicMetadata?.role === 'admin';

  if (!isAdmin) {
    redirect('/');
  }

  return <>{children}</>;
}
