import { createHash } from 'crypto';

export interface Appearance {
  year: number;
  month: number;
}

export interface MCQDocument {
  id: string;
  question: string;
  options: string[];
  correctOption: number;
  explanation: string;
  subject: string;
  appearances: Appearance[];
  hash: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Generate a unique hash signature for an MCQ based on question text and sorted options
 * This ensures the same question with same options always has the same hash
 */
export function generateMCQHash(question: string, options: string[]): string {
  // Normalize question: trim and lowercase
  const normalizedQuestion = question.trim().toLowerCase();
  
  // Sort options to ensure consistent hash regardless of order
  const sortedOptions = [...options].map(opt => opt.trim().toLowerCase()).sort();
  
  // Combine question and options
  const combined = normalizedQuestion + '|' + sortedOptions.join('|');
  
  // Generate MD5 hash
  return createHash('md5').update(combined).digest('hex');
}

/**
 * Check if an appearance already exists in the appearances array
 */
export function hasAppearance(appearances: Appearance[], year: number, month: number): boolean {
  return appearances.some(app => app.year === year && app.month === month);
}

/**
 * Add a new appearance if it doesn't already exist
 */
export function addAppearance(appearances: Appearance[], year: number, month: number): Appearance[] {
  if (hasAppearance(appearances, year, month)) {
    return appearances;
  }
  return [...appearances, { year, month }];
}
