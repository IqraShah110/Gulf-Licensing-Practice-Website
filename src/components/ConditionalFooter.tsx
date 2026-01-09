'use client';

import { usePathname } from 'next/navigation';
import Footer from './Footer';

export default function ConditionalFooter() {
  const pathname = usePathname();
  
  // Hide footer on exam pages
  const hideFooter = pathname?.startsWith('/exams');
  
  if (hideFooter) {
    return null;
  }
  
  return <Footer />;
}

