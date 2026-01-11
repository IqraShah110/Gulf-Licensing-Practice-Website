import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service | GulfMedExams',
  description: 'Terms of Service for GulfMedExams - Gulf Medical License Exam Preparation Platform',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
        <div className="mb-6 sm:mb-8 md:mb-12">
          <div className="inline-block px-3 py-1 sm:px-4 sm:py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs sm:text-sm font-medium mb-4 sm:mb-6">
            Legal
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-2 sm:mb-3 tracking-tight">Terms of Service</h1>
          <p className="text-xs sm:text-sm md:text-base text-gray-600">Last updated: January 6, 2026</p>
        </div>

        <div className="space-y-6 sm:space-y-8">
            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">1. Acceptance of Terms</h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                By accessing or using GulfMedExams (&quot;the Service&quot;, &quot;our platform&quot;), you agree to be bound by these Terms of Service (&quot;Terms&quot;). If you do not agree to these Terms, please do not use our Service. These Terms apply to all users, including visitors, registered users, and subscribers.
              </p>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">2. Description of Service</h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                GulfMedExams is an online exam preparation platform designed to help medical professionals prepare for Gulf Medical License examinations using past papers. Our Service includes access to practice questions, study materials, performance analytics, and related educational content across multiple medical specialties including Medicine, Surgery, Obstetrics & Gynecology, and Pediatrics.
              </p>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">3. User Accounts</h2>
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-1.5 sm:mb-2">3.1 Registration</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                    To access certain features, you must create an account. You agree to provide accurate, current, and complete information during registration and to update such information to keep it accurate and current.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-1.5 sm:mb-2">3.2 Account Security</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                    You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account. You must immediately notify us of any unauthorized use of your account.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-1.5 sm:mb-2">3.3 Account Restrictions</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                    You may not share your account with others, create multiple accounts, or transfer your account to another person without our prior written consent.
                  </p>
                </div>
              </div>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">4. Acceptable Use</h2>
              <div className="space-y-3 sm:space-y-4">
                <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">You agree not to:</p>
                <ul className="list-disc list-inside space-y-1.5 sm:space-y-2 ml-2 sm:ml-4 text-xs sm:text-sm md:text-base text-gray-700">
                  <li>Use the Service for any illegal or unauthorized purpose</li>
                  <li>Violate any laws in your jurisdiction</li>
                  <li>Reproduce, duplicate, copy, sell, or exploit any portion of the Service without permission</li>
                  <li>Share, distribute, or reproduce exam questions or proprietary content</li>
                  <li>Use automated systems or software to extract data from the Service</li>
                  <li>Attempt to gain unauthorized access to the Service or related systems</li>
                  <li>Upload viruses or malicious code</li>
                  <li>Harass, abuse, or harm other users</li>
                  <li>Impersonate any person or entity</li>
                  <li>Interfere with or disrupt the Service or servers</li>
                </ul>
              </div>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">5. Intellectual Property</h2>
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-1.5 sm:mb-2">5.1 Our Content</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                    All content on the Service, including text, graphics, logos, questions, answers, explanations, software, and other materials (&quot;Content&quot;) is owned by GulfMedExams or our licensors and is protected by copyright, trademark, and other intellectual property laws.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-1.5 sm:mb-2">5.2 License to Use</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                    Subject to these Terms, we grant you a limited, non-exclusive, non-transferable, revocable license to access and use the Service for your personal, non-commercial use in preparing for medical licensing examinations.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-1.5 sm:mb-2">5.3 Restrictions</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                    You may not copy, modify, distribute, sell, or lease any part of our Content or software. You may not reverse engineer or attempt to extract the source code of our software.
                  </p>
                </div>
              </div>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">6. Payment and Subscriptions</h2>
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-1.5 sm:mb-2">6.1 Fees</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                    Certain features of the Service require payment. You agree to pay all applicable fees as described at the time of purchase.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-1.5 sm:mb-2">6.2 Subscriptions</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                    Subscription fees are billed in advance on a recurring basis. Subscriptions automatically renew unless cancelled before the renewal date.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-1.5 sm:mb-2">6.3 Refunds</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                    Refund policies will be clearly stated at the time of purchase. Generally, payments are non-refundable except as required by law or as otherwise specified.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-800 mb-1.5 sm:mb-2">6.4 Price Changes</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                    We reserve the right to change our fees at any time. We will provide advance notice of any price changes for existing subscribers.
                  </p>
                </div>
              </div>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">7. Disclaimer of Warranties</h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed mb-3 sm:mb-4">
                THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.
              </p>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                We do not guarantee that the Service will be uninterrupted, secure, or error-free. We do not warrant that the Service will help you pass any examination. Your use of the Service is at your own risk.
              </p>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">8. Limitation of Liability</h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                TO THE MAXIMUM EXTENT PERMITTED BY LAW, GULFMEDEXAMS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUES, WHETHER INCURRED DIRECTLY OR INDIRECTLY, OR ANY LOSS OF DATA, USE, GOODWILL, OR OTHER INTANGIBLE LOSSES RESULTING FROM YOUR USE OF THE SERVICE.
              </p>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">9. Indemnification</h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                You agree to indemnify, defend, and hold harmless GulfMedExams and its officers, directors, employees, and agents from any claims, liabilities, damages, losses, and expenses arising out of or related to your use of the Service or violation of these Terms.
              </p>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">10. Termination</h2>
              <div className="space-y-2 sm:space-y-3">
                <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                  We may terminate or suspend your account and access to the Service immediately, without prior notice or liability, for any reason, including if you breach these Terms.
                </p>
                <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                  You may terminate your account at any time by contacting us. Upon termination, your right to use the Service will immediately cease.
                </p>
              </div>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">11. Content Accuracy</h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                While we strive to provide accurate and up-to-date medical information and exam questions, we do not guarantee the accuracy, completeness, or timeliness of the Content. The Service is intended as a study aid and should not replace professional medical education or advice.
              </p>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">12. Modification of Service</h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                We reserve the right to modify or discontinue the Service or any feature at any time without notice. We will not be liable to you or any third party for any modification, suspension, or discontinuation of the Service.
              </p>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">13. Governing Law</h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                These Terms shall be governed by and construed in accordance with applicable laws, without regard to conflict of law provisions. Any disputes arising from these Terms or the Service shall be resolved in the appropriate courts.
              </p>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">14. Changes to Terms</h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                We reserve the right to modify these Terms at any time. We will notify users of material changes by posting the updated Terms on the Service and updating the &quot;Last updated&quot; date. Your continued use of the Service after changes constitutes acceptance of the modified Terms.
              </p>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">15. Severability</h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                If any provision of these Terms is found to be unenforceable or invalid, that provision will be limited or eliminated to the minimum extent necessary, and the remaining provisions will remain in full force and effect.
              </p>
            </section>

            <section className="p-4 sm:p-5 bg-gray-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">16. Entire Agreement</h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed">
                These Terms, together with our Privacy Policy, constitute the entire agreement between you and GulfMedExams regarding the Service and supersede all prior agreements.
              </p>
            </section>

            <section className="p-4 sm:p-5 bg-blue-50 rounded-xl">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">17. Contact Information</h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-700 leading-relaxed mb-3">
                If you have any questions about these Terms, please contact us at:
              </p>
              <div className="p-3 sm:p-4 bg-white rounded-lg">
                <p className="text-xs sm:text-sm font-semibold text-gray-900 mb-1">Email:</p>
                <a href="mailto:gulfcertify@gmail.com" className="text-sm sm:text-base text-blue-600 hover:text-blue-700">
                  gulfcertify@gmail.com
                </a>
              </div>
            </section>
          </div>
        </div>
      </div>
  );
}
