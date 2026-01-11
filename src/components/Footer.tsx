import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-black text-gray-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 sm:gap-8 md:gap-12 mb-6 sm:mb-8 md:mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 sm:mb-3 md:mb-4">GulfMedExams</h3>
            <p className="text-gray-400 mb-3 sm:mb-4 md:mb-6 max-w-md leading-relaxed text-sm sm:text-base">
              Your comprehensive platform for Gulf Medical License exam preparation based on past papers. Practice with thousands of questions, track your progress, and achieve your certification goals.
            </p>
            <div className="flex flex-col gap-1 sm:gap-2 text-xs sm:text-sm">
              <div className="text-gray-500">Join thousands of medical professionals preparing for their exams</div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-2 sm:mb-3 md:mb-4 text-xs sm:text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 sm:space-y-3">
              <li>
                <Link href="/exams" className="text-gray-400 hover:text-white transition-colors text-xs sm:text-sm">
                  Practice Exams
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-gray-400 hover:text-white transition-colors text-xs sm:text-sm">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-400 hover:text-white transition-colors text-xs sm:text-sm">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold mb-2 sm:mb-3 md:mb-4 text-xs sm:text-sm uppercase tracking-wider">Legal</h4>
            <ul className="space-y-2 sm:space-y-3">
              <li>
                <Link href="/terms" className="text-gray-400 hover:text-white transition-colors text-xs sm:text-sm">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-gray-400 hover:text-white transition-colors text-xs sm:text-sm">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-800 mb-4 sm:mb-6 md:mb-8"></div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-2 sm:gap-3 md:gap-4">
          <p className="text-xs sm:text-sm text-gray-500">
            © {new Date().getFullYear()} GulfMedExams. All rights reserved.
          </p>
          <div className="text-xs sm:text-sm text-gray-500">
            Made for medical professionals pursuing Gulf licensing
          </div>
        </div>
      </div>
    </footer>
  );
}
