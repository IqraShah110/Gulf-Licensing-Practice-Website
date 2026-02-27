# GulfMedExams (gulfcertify)

A modern exam preparation platform for **Gulf Medical License exams** (SMLE, DHA, DOH, MOH, QCHP, OMSB, NHRA, Kuwait MOH and more).  
GulfMedExams lets medical professionals practice with **5,000+ MCQs based on real past papers**, run full mock tests, and track performance – **100% free forever**.

## Features

- **Real past-paper questions**: 5,000+ MCQs sourced from actual Gulf medical exams.
- **Multiple exam boards**: SMLE, DHA, DOH, MOH (UAE), QCHP, OMSB, NHRA, Kuwait MOH.
- **Subject-wise practice**: Medicine, Surgery, Pediatrics, Obstetrics & Gynecology.
- **Multiple practice modes**: Exam-wise, subject-wise, and full mock tests.
- **Performance analytics**: Track progress and identify weak areas.
- **Responsive UI**: Optimized for desktop and mobile.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript, React 19
- **Styling**: Tailwind CSS 4
- **Auth**: Clerk / Better Auth
- **Database & Storage**: MongoDB, LibSQL
- **Email & AI**: Nodemailer, @google/genai

## Getting Started

### Prerequisites

- Node.js 18+ (recommended)
- npm (bundled with Node)

### Installation

```bash
npm install
```

### Environment variables

Create a `.env.local` file in the project root (see the existing `.env.local` example in the repo or deployment docs) and fill in:

- Database connection strings (MongoDB / LibSQL)
- Clerk / auth keys
- Email (Nodemailer) settings
- Any AI-related keys (Google GenAI)

### Development

Run the dev server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production build

```bash
npm run build
npm start
```

## Project Structure (high level)

- `src/app` – Next.js App Router pages (home, exams, about, auth, admin, APIs).
- `src/components` – Reusable UI components (exam modals, navigation, layout).
- `src/lib` – Exam data, auth, MongoDB, utilities.
- `docs/` – Architecture, CSV import format, and security notes.

## License

This project is proprietary and not licensed for redistribution unless stated otherwise by the repository owner.
