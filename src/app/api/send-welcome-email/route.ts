import { transporter } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email, name } = await request.json();

    if (!email) {
      return Response.json({ error: 'Email is required' }, { status: 400 });
    }

    // Send welcome email
    await transporter.sendMail({
      from: process.env.MAIL_DEFAULT_SENDER,
      to: email,
      subject: 'Welcome to GulfCertify! 🎉',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">Welcome to GulfCertify!</h2>
          <p>Hi ${name || 'there'},</p>
          <p>Your account has been successfully created. Get ready to ace your Gulf Medical License exams!</p>
          <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">What's Next?</h3>
            <ul style="line-height: 1.8;">
              <li>📘 Access 5000+ MCQs</li>
              <li>📚 Practice by exam or subject</li>
              <li>💯 Take mock tests</li>
              <li>🎯 Track your progress</li>
            </ul>
          </div>
          <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/exams" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px;">Start Practicing</a>
          <p style="margin-top: 30px; color: #666;">Good luck with your preparation!</p>
        </div>
      `,
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Failed to send welcome email:', error);
    return Response.json({ error: 'Failed to send email' }, { status: 500 });
  }
}
