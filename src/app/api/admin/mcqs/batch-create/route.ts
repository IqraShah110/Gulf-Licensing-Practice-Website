import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getDatabase } from '@/lib/mongodb';
import { randomUUID } from 'crypto';
import { generateMCQHash, type Appearance } from '@/lib/mcq-utils';

async function verifyAdmin(userId: string) {
  const { clerkClient } = await import('@clerk/nextjs/server');
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  
  const isAdmin = 
    user.primaryEmailAddress?.emailAddress === 'actualshayan@gmail.com' ||
    user.publicMetadata?.role === 'admin';
  
  return isAdmin;
}

interface MCQ {
  question: string;
  options: string[];
  correctOption: number;
  explanation: string;
  subject: string;
  year: number;
  month: number;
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

    const { mcqs, autoResolveDuplicates } = await request.json();

    if (!Array.isArray(mcqs) || mcqs.length === 0) {
      return NextResponse.json({ error: 'Invalid MCQs array' }, { status: 400 });
    }

    const db = await getDatabase();
    const mcqsCollection = db.collection('mcqs');

    // Step 1: Validate and hash all MCQs
    const validMcqs: Array<MCQ & { hash: string }> = [];
    
    for (const mcq of mcqs) {
      // Trim all text fields
      const trimmedMcq = {
        question: mcq.question?.trim() || '',
        options: mcq.options?.map((opt: string) => opt?.trim() || '') || [],
        correctOption: mcq.correctOption,
        explanation: mcq.explanation?.trim() || '',
        subject: mcq.subject?.trim() || '',
        year: mcq.year,
        month: mcq.month,
      };

      // Validate MCQ
      if (
        !trimmedMcq.question ||
        !Array.isArray(trimmedMcq.options) ||
        trimmedMcq.options.length < 2 ||
        trimmedMcq.options.length > 4 ||
        typeof trimmedMcq.correctOption !== 'number' ||
        trimmedMcq.correctOption < 0 ||
        trimmedMcq.correctOption >= trimmedMcq.options.length ||
        !trimmedMcq.explanation ||
        !trimmedMcq.subject ||
        !['Medicine', 'Surgery', 'Pediatrics', 'Gynae', 'Paeds'].includes(trimmedMcq.subject) ||
        !trimmedMcq.year ||
        !trimmedMcq.month
      ) {
        console.error('Invalid MCQ:', trimmedMcq);
        continue;
      }

      // Normalize subject name
      const normalizedSubject = trimmedMcq.subject === 'Paeds' ? 'Pediatrics' : trimmedMcq.subject;
      
      const hash = generateMCQHash(trimmedMcq.question, trimmedMcq.options);
      validMcqs.push({ ...trimmedMcq, subject: normalizedSubject, hash });
    }

    if (validMcqs.length === 0) {
      return NextResponse.json({ error: 'No valid MCQs found' }, { status: 400 });
    }

    // Step 2: Deduplicate within the batch itself (merge appearances for same hash)
    const batchMap = new Map<string, { mcq: MCQ & { hash: string }; appearances: Array<{ year: number; month: number }> }>();
    let batchDuplicatesSkipped = 0;
    
    for (const mcq of validMcqs) {
      const existing = batchMap.get(mcq.hash);
      if (existing) {
        // Check if this appearance already exists in the batch
        const hasAppearance = existing.appearances.some(
          app => app.year === mcq.year && app.month === mcq.month
        );
        if (!hasAppearance) {
          // Same question, different appearance - add it
          existing.appearances.push({ year: mcq.year, month: mcq.month });
        } else {
          // Exact duplicate within batch (same question + same appearance) - skip it
          batchDuplicatesSkipped++;
          console.log(`Skipping batch duplicate: "${mcq.question.substring(0, 50)}..." (${mcq.year}/${mcq.month})`);
        }
      } else {
        batchMap.set(mcq.hash, {
          mcq,
          appearances: [{ year: mcq.year, month: mcq.month }]
        });
      }
    }

    if (batchDuplicatesSkipped > 0) {
      console.log(`Removed ${batchDuplicatesSkipped} exact duplicates found within the batch itself`);
    }

    // Step 3: Get all hashes and check database in single query
    const allHashes = Array.from(batchMap.keys());
    const existingDocs = await mcqsCollection.find({ hash: { $in: allHashes } }).toArray();
    const existingMap = new Map(existingDocs.map(doc => [doc.hash, doc]));

    // Step 4: Categorize into insert vs update
    const toInsert: any[] = [];
    const updateOps: any[] = [];
    const duplicates: any[] = [];
    let skippedCount = 0;

    for (const [hash, { mcq, appearances }] of batchMap) {
      const existing = existingMap.get(hash);
      
      if (existing) {
        // Check which appearances are new
        const newAppearances = appearances.filter(
          app => !existing.appearances?.some(
            (exApp: Appearance) => exApp.year === app.year && exApp.month === app.month
          )
        );

        if (newAppearances.length > 0) {
          // Add new appearances to existing MCQ
          updateOps.push({
            updateOne: {
              filter: { hash },
              update: { 
                $addToSet: { appearances: { $each: newAppearances } },
                $set: { updatedAt: new Date() }
              }
            }
          });
        } else if (!autoResolveDuplicates) {
          // Exact duplicate
          duplicates.push({
            index: validMcqs.indexOf(mcq),
            mcq,
            existing: {
              _id: existing._id,
              question: existing.question,
              subject: existing.subject,
              appearances: existing.appearances,
            },
          });
        } else {
          skippedCount++;
        }
      } else {
        // New MCQ
        toInsert.push({
          id: randomUUID(),
          question: mcq.question,
          options: mcq.options,
          correctOption: mcq.correctOption,
          explanation: mcq.explanation,
          subject: mcq.subject,
          appearances,
          hash,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }

    // If duplicates found and not auto-resolving, return them for user decision
    if (duplicates.length > 0 && !autoResolveDuplicates) {
      return NextResponse.json({ 
        duplicates,
        message: 'Duplicates found. Please review and resolve.',
      });
    }

    // Step 5: Execute bulk operations
    let addedCount = 0;
    let updatedCount = 0;

    if (toInsert.length > 0) {
      const result = await mcqsCollection.insertMany(toInsert, { ordered: false });
      addedCount = result.insertedCount;
    }

    if (updateOps.length > 0) {
      const result = await mcqsCollection.bulkWrite(updateOps, { ordered: false });
      updatedCount = result.modifiedCount;
    }

    return NextResponse.json({
      success: true,
      added: addedCount,
      updated: updatedCount,
      skipped: skippedCount,
      batchDuplicates: batchDuplicatesSkipped,
    });
  } catch (error: any) {
    console.error('Error batch creating MCQs:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
