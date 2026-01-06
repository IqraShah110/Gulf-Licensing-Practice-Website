# GulfCertify Setup Instructions

## Authentication System

This app uses **better-auth** with MongoDB for authentication, supporting:
- ✅ Email/Password authentication
- ✅ Google OAuth
- ✅ Email verification
- ✅ Welcome emails via nodemailer
- ✅ OTP support

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
The `.env.local` file is already configured with:
- MongoDB connection (MongoDB Atlas)
- Email settings (Gmail SMTP)
- Google OAuth credentials
- Better Auth secret

### 3. Run Development Server
```bash
npm run dev
```

Visit http://localhost:3000

## Features Implemented

### 🎨 Components
- **Navbar**: Responsive navigation with auth state
- **Footer**: Complete footer with links and social media

### 🏠 Landing Page (`/`)
- Hero section with CTA buttons
- Stats showcase (5000+ MCQs, 4 Subjects, 100% Free)
- Feature highlights (Exam-wise, Subject-wise, Mock Tests)
- Call-to-action section

### 🔐 Authentication Pages
- **`/login`**: Email/password + Google OAuth
  - Supports `?next=/path` parameter for redirects
- **`/signup`**: Registration with email verification
  - Sends welcome email on successful signup
  - Password validation (min 8 characters)
  - Success confirmation screen

### 🔒 Protected Routes
- **`/exams`**: Requires authentication
  - Redirects to `/login?next=/exams` if not logged in
  - Uses server-side layout protection

### 📧 Email Features
- **Welcome Email**: Sent after successful signup
- **OTP Support**: API endpoint at `/api/send-otp`
- **Password Reset**: Email with reset link

## API Routes

- `/api/auth/[...all]` - Better Auth handler (login, signup, OAuth)
- `/api/send-welcome-email` - POST: Send welcome email
- `/api/send-otp` - POST: Send OTP for verification

## MongoDB Collections

Better-auth automatically creates these collections:
- `users` - User accounts
- `sessions` - Active sessions
- `accounts` - OAuth accounts
- `verifications` - Email verification tokens

## Google OAuth Setup

Already configured with:
- Client ID and Secret in `.env.local`
- Redirect URI: `http://localhost:3000/api/auth/google/callback`

Make sure this redirect URI is added in your Google Cloud Console.

## Email Configuration

Using Gmail SMTP:
- Server: `smtp.gmail.com`
- Port: 587
- Credentials in `.env.local`

**Note**: For Gmail, you may need to use an App Password instead of your regular password.

## Next Steps

1. **Add Exam Content**: Populate MongoDB with MCQs
2. **Build Exam Interface**: Create exam-taking UI in `/exams`
3. **Add Subject Pages**: Create subject-wise practice routes
4. **Mock Test Generator**: Implement random test generation
5. **Progress Tracking**: Add user progress dashboard

## File Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx      # Login page
│   │   └── signup/page.tsx     # Signup page
│   ├── api/
│   │   ├── auth/[...all]/      # Better-auth handler
│   │   ├── send-welcome-email/ # Welcome email API
│   │   └── send-otp/           # OTP API
│   ├── exams/
│   │   ├── layout.tsx          # Protected layout
│   │   └── page.tsx            # Exams page (protected)
│   ├── layout.tsx              # Root layout with Navbar/Footer
│   └── page.tsx                # Landing page
├── components/
│   ├── Navbar.tsx              # Navigation component
│   └── Footer.tsx              # Footer component
└── lib/
    ├── auth.ts                 # Better-auth config
    └── auth-client.ts          # Client-side auth utilities
```

## Troubleshooting

### MongoDB Connection
- Verify `MONGODB_URI` in `.env.local`
- Check MongoDB Atlas network access settings
- Ensure database user has proper permissions

### Email Not Sending
- Verify Gmail credentials
- Use App Password for Gmail
- Check firewall/network settings for port 587

### Google OAuth Issues
- Verify redirect URI in Google Console
- Check Client ID and Secret
- Ensure app is in testing/production mode

## Theme

**GulfCertify** - Gulf Medical License Exam Preparation
- Primary Color: Blue (#2563eb)
- Clean, modern UI with focus on learning
- Mobile-responsive design
