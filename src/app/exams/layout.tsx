import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Practice Exams | GulfMedExams',
  description: 'Practice medical licensing exams based on past papers. No login required - practice freely or save your progress by signing in.',
};

export default async function ExamsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
