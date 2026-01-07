import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { GoogleGenAI } from '@google/genai';

async function verifyAdmin(userId: string) {
  const { clerkClient } = await import('@clerk/nextjs/server');
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  
  const isAdmin = 
    user.primaryEmailAddress?.emailAddress === 'actualshayan@gmail.com' ||
    user.publicMetadata?.role === 'admin';
  
  return isAdmin;
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin = await verifyAdmin(userId);
    if (!isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const contentType = request.headers.get('content-type');
    let text = '';
    let year: number;
    let month: number;

    if (contentType?.includes('multipart/form-data')) {
      // Handle PDF upload
      const formData = await request.formData();
      const pdfFile = formData.get('pdf') as File;
      year = parseInt(formData.get('year') as string);
      month = parseInt(formData.get('month') as string);

      if (!pdfFile) {
        return NextResponse.json({ error: 'No PDF file provided' }, { status: 400 });
      }

      if (pdfFile.size > 10 * 1024 * 1024) {
        return NextResponse.json({ error: 'PDF file too large (max 10MB)' }, { status: 400 });
      }

      // Convert PDF to base64
      const bytes = await pdfFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64Pdf = buffer.toString('base64');

      // Use PDF with Gemini
      return await processPdfWithGemini(base64Pdf, pdfFile.type, year, month);
    } else {
      // Handle text input
      const body = await request.json();
      text = body.text;
      year = body.year;
      month = body.month;

      if (!text || !year || !month) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      }

      return await processTextWithGemini(text, year, month);
    }
  } catch (error: any) {
    console.error('Error parsing MCQs with AI:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

async function processPdfWithGemini(base64Pdf: string, mimeType: string, year: number, month: number) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 });
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const prompt = `You are an expert medical educator tasked with extracting and normalizing MCQs from a PDF document that may contain text and images.

CRITICAL REQUIREMENTS:
1. Extract question text EXACTLY as written - preserve ALL wording, punctuation, and formatting
2. Extract options EXACTLY as written - preserve all text verbatim
3. Extract text from images if they contain MCQ content
4. Identify the correct option based on provided answers (Answer: A/B/C/D or answer indicators)
5. Classify subject into EXACTLY ONE of: Medicine, Surgery, Pediatrics, Gynae (based on question content)
6. Generate a clear, concise explanation (2-3 sentences) on why the correct option is correct
7. Each MCQ must have 2-4 options (A, B, C, D)
8. If answer is ambiguous or missing, use best medical judgment to determine correct option

OUTPUT FORMAT (JSON array):
[
  {
    "question": "exact question text from original",
    "options": ["exact option A text", "exact option B text", ...],
    "correctOption": 0,
    "explanation": "Clear explanation of why this option is correct",
    "subject": "Medicine|Surgery|Pediatrics|Gynae"
  }
]

IMPORTANT:
- correctOption is 0-indexed (0=A, 1=B, 2=C, 3=D)
- Remove any non-English characters or symbols that don't belong to the question
- Normalize spacing and line breaks in questions/options but keep medical terminology exact
- If PDF contains multiple MCQs, extract ALL of them
- Process both text and images in the PDF
- Return valid JSON array only`;

  const config = {
    temperature: 0,
    thinkingConfig: {
      thinkingBudget: 0,
    },
    responseMimeType: 'application/json',
  } as any;

  const model = 'gemini-2.5-flash';
  const contents = [
    {
      role: 'user',
      parts: [
        { text: prompt },
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Pdf,
          },
        },
      ],
    },
  ];

  const response = await ai.models.generateContentStream({
    model,
    config,
    contents,
  });

  let fullResponse = '';
  try {
    for await (const chunk of response) {
      if (chunk.text) {
        fullResponse += chunk.text;
      }
    }
  } catch (streamError) {
    console.error('Stream error:', streamError);
    // Continue with whatever we received
  }

  // Check if response looks incomplete (doesn't end with ] or has unclosed structures)
  const trimmed = fullResponse.trim();
  if (!trimmed.endsWith(']') && !trimmed.endsWith('}]')) {
    console.warn('Response appears incomplete:', trimmed.slice(-100));
    // Try to close the JSON array properly
    if (trimmed.includes('[')) {
      // Remove incomplete last item
      const lastComma = trimmed.lastIndexOf(',');
      if (lastComma > 0) {
        fullResponse = trimmed.substring(0, lastComma) + '\n]';
      } else {
        fullResponse = trimmed + ']';
      }
    }
  }

  let mcqs;
  try {
    mcqs = JSON.parse(fullResponse);
  } catch (e) {
    console.error('Failed to parse AI response:', fullResponse);
    // Try to extract valid JSON items even if response is incomplete
    try {
      // Attempt to extract complete MCQ objects
      const matches = fullResponse.matchAll(/\{[^}]*"question"[^}]*"options"[^}]*"correctOption"[^}]*"explanation"[^}]*"subject"[^}]*\}/g);
      const validItems = [];
      for (const match of matches) {
        try {
          const item = JSON.parse(match[0]);
          validItems.push(item);
        } catch {}
      }
      if (validItems.length > 0) {
        mcqs = validItems;
        console.log(`Extracted ${validItems.length} valid MCQs from incomplete response`);
      } else {
        return NextResponse.json({ error: 'Failed to parse AI response', details: fullResponse.substring(0, 500) }, { status: 500 });
      }
    } catch {
      return NextResponse.json({ error: 'Failed to parse AI response', details: fullResponse.substring(0, 500) }, { status: 500 });
    }
  }

  if (!Array.isArray(mcqs)) {
    return NextResponse.json({ error: 'Invalid response format' }, { status: 500 });
  }

  const validMcqs = mcqs.filter((mcq: any) => {
    return (
      mcq.question &&
      Array.isArray(mcq.options) &&
      mcq.options.length >= 2 &&
      mcq.options.length <= 4 &&
      typeof mcq.correctOption === 'number' &&
      mcq.correctOption >= 0 &&
      mcq.correctOption < mcq.options.length &&
      mcq.explanation &&
      mcq.subject &&
      ['Medicine', 'Surgery', 'Pediatrics', 'Gynae'].includes(mcq.subject)
    );
  });

  return NextResponse.json({ mcqs: validMcqs });
}

async function processTextWithGemini(text: string, year: number, month: number) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 });
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const prompt = `You are an expert medical educator tasked with extracting and normalizing MCQs from bulk text.

CRITICAL REQUIREMENTS:
1. Extract question text EXACTLY as written - preserve ALL wording, punctuation, and formatting
2. Extract options EXACTLY as written - preserve all text verbatim
3. Identify the correct option based on provided answers (Answer: A/B/C/D or answer indicators)
4. Classify subject into EXACTLY ONE of: Medicine, Surgery, Pediatrics, Gynae (based on question content)
5. Generate a clear, concise explanation (2-3 sentences) on why the correct option is correct
6. Each MCQ must have 2-4 options (A, B, C, D)
7. If answer is ambiguous or missing, use best medical judgment to determine correct option

INPUT TEXT:
${text}

OUTPUT FORMAT (JSON array):
[
  {
    "question": "exact question text from original",
    "options": ["exact option A text", "exact option B text", ...],
    "correctOption": 0,
    "explanation": "Clear explanation of why this option is correct",
    "subject": "Medicine|Surgery|Pediatrics|Gynae"
  }
]

IMPORTANT:
- correctOption is 0-indexed (0=A, 1=B, 2=C, 3=D)
- Remove any non-English characters or symbols that don't belong to the question
- Normalize spacing and line breaks in questions/options but keep medical terminology exact
- If text contains multiple MCQs, extract ALL of them
- Return valid JSON array only`;

  const config = {
    temperature: 0,
    thinkingConfig: {
      thinkingBudget: 0,
    },
    responseMimeType: 'application/json',
  } as any;

  const model = 'gemini-2.5-flash';
  const contents = [
    {
      role: 'user',
      parts: [{ text: prompt }],
    },
  ];

  const response = await ai.models.generateContentStream({
    model,
    config,
    contents,
  });

  let fullResponse = '';
  try {
    for await (const chunk of response) {
      if (chunk.text) {
        fullResponse += chunk.text;
      }
    }
  } catch (streamError) {
    console.error('Stream error:', streamError);
    // Continue with whatever we received
  }

  // Check if response looks incomplete
  const trimmed = fullResponse.trim();
  if (!trimmed.endsWith(']') && !trimmed.endsWith('}]')) {
    console.warn('Response appears incomplete:', trimmed.slice(-100));
    // Try to close the JSON array properly
    if (trimmed.includes('[')) {
      const lastComma = trimmed.lastIndexOf(',');
      if (lastComma > 0) {
        fullResponse = trimmed.substring(0, lastComma) + '\n]';
      } else {
        fullResponse = trimmed + ']';
      }
    }
  }

  let mcqs;
  try {
    mcqs = JSON.parse(fullResponse);
  } catch (e) {
    console.error('Failed to parse AI response:', fullResponse);
    // Try to extract valid JSON items
    try {
      const matches = fullResponse.matchAll(/\{[^}]*"question"[^}]*"options"[^}]*"correctOption"[^}]*"explanation"[^}]*"subject"[^}]*\}/g);
      const validItems = [];
      for (const match of matches) {
        try {
          const item = JSON.parse(match[0]);
          validItems.push(item);
        } catch {}
      }
      if (validItems.length > 0) {
        mcqs = validItems;
        console.log(`Extracted ${validItems.length} valid MCQs from incomplete response`);
      } else {
        return NextResponse.json({ error: 'Failed to parse AI response', details: fullResponse.substring(0, 500) }, { status: 500 });
      }
    } catch {
      return NextResponse.json({ error: 'Failed to parse AI response', details: fullResponse.substring(0, 500) }, { status: 500 });
    }
  }

  // Validate MCQs
  if (!Array.isArray(mcqs)) {
    return NextResponse.json({ error: 'Invalid response format' }, { status: 500 });
  }

  const validMcqs = mcqs.filter((mcq: any) => {
    return (
      mcq.question &&
      Array.isArray(mcq.options) &&
      mcq.options.length >= 2 &&
      mcq.options.length <= 4 &&
      typeof mcq.correctOption === 'number' &&
      mcq.correctOption >= 0 &&
      mcq.correctOption < mcq.options.length &&
      mcq.explanation &&
      mcq.subject &&
      ['Medicine', 'Surgery', 'Pediatrics', 'Gynae'].includes(mcq.subject)
    );
  });

  return NextResponse.json({ mcqs: validMcqs });
}
