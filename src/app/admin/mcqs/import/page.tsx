'use client';

import { useState } from 'react';
import { Sparkles, Upload, Check, AlertCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface ParsedMCQ {
  question: string;
  options: string[];
  correctOption: number;
  explanation: string;
  subject: string;
  year: number;
  month: number;
}

interface DuplicateInfo {
  index: number;
  mcq: ParsedMCQ;
  existing: any;
  action: 'keep-new' | 'keep-existing' | 'skip';
}

export default function ImportMCQsPage() {
  const [bulkText, setBulkText] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [inputMode, setInputMode] = useState<'text' | 'pdf' | 'csv'>('text');
  const [parsing, setParsing] = useState(false);
  const [parsedMcqs, setParsedMcqs] = useState<ParsedMCQ[]>([]);
  const [duplicates, setDuplicates] = useState<DuplicateInfo[]>([]);
  const [adding, setAdding] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [autoResolveDuplicates, setAutoResolveDuplicates] = useState(false);

  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const parseCSV = async (file: File): Promise<ParsedMCQ[]> => {
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(line => line.trim());
    
    if (lines.length < 2) {
      throw new Error('CSV file is empty or has no data rows');
    }

    // Parse a CSV line with proper quote handling
    const parseCSVLine = (line: string, delimiter: string): string[] => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        const nextChar = line[i + 1];
        
        if (char === '"') {
          if (inQuotes && nextChar === '"') {
            // Escaped quote
            current += '"';
            i++; // Skip next quote
          } else {
            // Toggle quote state
            inQuotes = !inQuotes;
          }
        } else if (char === delimiter && !inQuotes) {
          // Field separator
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      
      result.push(current.trim());
      return result;
    };

    // Auto-detect delimiter (prefer tab, fallback to comma)
    const firstLine = lines[0];
    const delimiter = firstLine.includes('\t') ? '\t' : ',';
    
    console.log('Detected delimiter:', delimiter === '\t' ? 'TAB' : 'COMMA');
    console.log('Total lines:', lines.length);

    // Parse header
    const headers = parseCSVLine(firstLine, delimiter).map(h => h.trim().toLowerCase());
    console.log('Headers:', headers);
    
    const mcqs: ParsedMCQ[] = [];

    const parseYearCandidate = (value: string | undefined): number | null => {
      const raw = (value || '').trim();
      if (!raw) return null;
      const n = parseInt(raw, 10);
      if (!Number.isFinite(n)) return null;
      if (n < 2000 || n > 2100) return null;
      return n;
    };

    const parseMonthCandidate = (value: string | undefined): number | null => {
      const raw = (value || '').trim();
      if (!raw) return null;

      // Numeric month ("1".."12")
      const n = parseInt(raw, 10);
      if (Number.isFinite(n) && String(n) === raw && n >= 1 && n <= 12) {
        return n;
      }

      // Month name ("January")
      const idx = MONTHS.findIndex(m => m.toLowerCase() === raw.toLowerCase());
      if (idx >= 0) return idx + 1;

      return null;
    };

    // Parse data rows
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i], delimiter);
      
      console.log(`Row ${i}: ${values.length} columns`);

      const row: Record<string, string> = {};
      headers.forEach((header, idx) => {
        row[header] = values[idx]?.trim() || '';
      });

      // Extract options (A, B, C, D) - only non-empty ones
      const options: string[] = [];
      ['option_a', 'option_b', 'option_c', 'option_d'].forEach(key => {
        const value = row[key]?.trim();
        if (value) {
          options.push(value);
          console.log(`Row ${i}: ${key} = "${value.substring(0, 50)}..."`);
        }
      });

      console.log(`Row ${i}: Found ${options.length} options`);

      if (options.length < 2) {
        console.warn(`Row ${i + 1}: Skipping - less than 2 options. Row data:`, row);
        continue;
      }

      // Convert correct_answer (A/B/C/D) to 0-indexed
      const correctLetter = row.correct_answer?.toUpperCase();
      const correctOption = correctLetter ? correctLetter.charCodeAt(0) - 65 : 0;

      if (correctOption < 0 || correctOption >= options.length) {
        console.warn(`Row ${i + 1}: Invalid correct answer "${correctLetter}" for ${options.length} options`);
        continue;
      }

      // Year/month parsing (robust to swapped columns)
      // Some files put month name under "year" column and year under "month" column.
      const yearFromYearCol = parseYearCandidate(row.year);
      const yearFromMonthCol = parseYearCandidate(row.month);
      const monthFromMonthCol = parseMonthCandidate(row.month);
      const monthFromYearCol = parseMonthCandidate(row.year);

      const parsedYear = yearFromYearCol ?? yearFromMonthCol ?? new Date().getFullYear();
      const parsedMonth = monthFromMonthCol ?? monthFromYearCol ?? (new Date().getMonth() + 1);

      mcqs.push({
        question: row.question_text?.trim() || '',
        options,
        correctOption,
        explanation: row.explanation?.trim().replace(/<br\s*\/?>/g, '\n') || '',
        subject: row.subject?.trim() || '',
        year: parsedYear,
        month: parsedMonth,
      });
    }

    console.log(`Successfully parsed ${mcqs.length} MCQs`);
    return mcqs;
  };

  const handleParse = async () => {
    if (inputMode === 'text' && !bulkText.trim()) return;
    if (inputMode === 'pdf' && !pdfFile) return;
    if (inputMode === 'csv' && !csvFile) return;

    setParsing(true);
    try {
      let mcqs: ParsedMCQ[] = [];
      
      if (inputMode === 'csv') {
        // Parse CSV directly
        mcqs = await parseCSV(csvFile!);
        setParsedMcqs(mcqs);
      } else if (inputMode === 'pdf') {
        const formData = new FormData();
        formData.append('pdf', pdfFile!);
        formData.append('year', year.toString());
        formData.append('month', month.toString());

        const response = await fetch('/api/admin/mcqs/ai-parse', {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();
        if (response.ok && data.mcqs) {
          setParsedMcqs(data.mcqs);
        } else {
          alert('Failed to parse MCQs: ' + (data.error || 'Unknown error'));
        }
      } else {
        const response = await fetch('/api/admin/mcqs/ai-parse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: bulkText, year, month }),
        });

        const data = await response.json();
        if (response.ok && data.mcqs) {
          setParsedMcqs(data.mcqs);
        } else {
          alert('Failed to parse MCQs: ' + (data.error || 'Unknown error'));
        }
      }
    } catch (error) {
      console.error('Error parsing MCQs:', error);
      alert('Failed to parse MCQs: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setParsing(false);
    }
  };

  const handleAdd = async () => {
    if (parsedMcqs.length === 0) return;

    setAdding(true);
    try {
      // For CSV mode, use year/month from each MCQ (already in CSV)
      // For text/PDF mode, override with selected year/month
      const mcqsToSubmit = inputMode === 'csv' 
        ? parsedMcqs 
        : parsedMcqs.map(mcq => ({
            ...mcq,
            year,
            month,
          }));

      const response = await fetch('/api/admin/mcqs/batch-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          mcqs: mcqsToSubmit,
          autoResolveDuplicates 
        }),
      });

      const data = await response.json();
      if (response.ok) {
        if (data.duplicates && data.duplicates.length > 0 && !autoResolveDuplicates) {
          setDuplicates(data.duplicates.map((d: any, idx: number) => ({
            ...d,
            action: 'skip'
          })));
        } else {
          const messages = [];
          if (data.added > 0) messages.push(`${data.added} new MCQs added`);
          if (data.updated > 0) messages.push(`${data.updated} existing MCQs updated with new appearances`);
          if (data.skipped > 0) messages.push(`${data.skipped} duplicates skipped`);
          if (data.batchDuplicates > 0) messages.push(`${data.batchDuplicates} duplicates removed from batch`);
          alert(messages.join(', ') || 'No changes made');
          setBulkText('');
          setCsvFile(null);
          setPdfFile(null);
          setParsedMcqs([]);
          setDuplicates([]);
        }
      } else {
        alert('Failed to add MCQs: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error adding MCQs:', error);
      alert('Failed to add MCQs');
    } finally {
      setAdding(false);
    }
  };

  const handleResolveDuplicates = async () => {
    setAdding(true);
    try {
      const mcqsToAdd = duplicates
        .filter(d => d.action === 'keep-new')
        .map(d => ({
          ...d.mcq,
          year,
          month,
        }));

      const response = await fetch('/api/admin/mcqs/batch-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          mcqs: mcqsToAdd,
          skipDuplicateCheck: true
        }),
      });

      const data = await response.json();
      if (response.ok) {
        alert(`Successfully added ${data.added} MCQs. ${duplicates.filter(d => d.action === 'skip').length} duplicates skipped.`);
        setBulkText('');
        setParsedMcqs([]);
        setDuplicates([]);
      } else {
        alert('Failed to add MCQs: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error adding MCQs:', error);
      alert('Failed to add MCQs');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link href="/admin/mcqs" className="text-sm text-blue-600 hover:text-blue-700 mb-4 inline-block">
            ← Back to MCQs Manager
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-purple-600" />
            AI MCQ Import
          </h1>
          <p className="text-lg text-gray-600">Paste bulk MCQ text and let AI extract and normalize them</p>
        </div>

        {duplicates.length === 0 ? (
          <>
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-6">
              {/* Year/Month selector - only for text/PDF modes */}
              {inputMode !== 'csv' && (
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Year *</label>
                    <input
                      type="number"
                      value={year}
                      onChange={(e) => setYear(parseInt(e.target.value))}
                      min="2000"
                      max="2100"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Month *</label>
                    <select
                      value={month}
                      onChange={(e) => setMonth(parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      {MONTHS.map((m, idx) => (
                        <option key={idx} value={idx + 1}>{m}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="mb-4">
                <div className="flex gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setInputMode('text')}
                    className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                      inputMode === 'text'
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Paste Text
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('pdf')}
                    className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                      inputMode === 'pdf'
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Upload PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode('csv')}
                    className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                      inputMode === 'csv'
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Upload CSV/Excel
                  </button>
                </div>

                {inputMode === 'text' ? (
                  <>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Paste MCQ Text *
                    </label>
                    <textarea
                      value={bulkText}
                      onChange={(e) => setBulkText(e.target.value)}
                      placeholder="Paste your MCQs here... AI will extract questions, options, correct answers, and explanations"
                      rows={12}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                    />
                  </>
                ) : inputMode === 'pdf' ? (
                  <>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Upload PDF (up to 10MB) *
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-purple-400 transition-colors">
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 10 * 1024 * 1024) {
                              alert('File size must be less than 10MB');
                              return;
                            }
                            setPdfFile(file);
                          }
                        }}
                        className="hidden"
                        id="pdf-upload"
                      />
                      <label
                        htmlFor="pdf-upload"
                        className="cursor-pointer flex flex-col items-center gap-2"
                      >
                        <Upload className="w-12 h-12 text-gray-400" />
                        {pdfFile ? (
                          <div className="text-sm">
                            <p className="font-medium text-gray-900">{pdfFile.name}</p>
                            <p className="text-gray-500">{(pdfFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-600">
                            <p className="font-medium">Click to upload PDF</p>
                            <p className="text-xs text-gray-500">Max size: 10MB</p>
                          </div>
                        )}
                      </label>
                    </div>
                  </>
                ) : (
                  <>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Upload CSV/Excel File *
                    </label>
                    <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-xs text-green-800 font-medium mb-1">✓ CSV Mode: Year & month are read from file</p>
                      <p className="text-xs text-green-700">
                        Each MCQ uses its own year/month from the CSV columns. Duplicate questions from different tests will be merged into appearances array.
                      </p>
                    </div>
                    <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-xs text-blue-800 font-medium mb-1">Required CSV Format:</p>
                      <code className="text-xs text-blue-700 block">
                        question_text  option_a  option_b  option_c  option_d  correct_answer  explanation  subject  year  month
                      </code>
                      <p className="text-xs text-blue-600 mt-2">
                        <strong>IMPORTANT:</strong> Use <strong>Tab-separated</strong> (.tsv) format to avoid issues with commas in text.
                      </p>
                      <p className="text-xs text-blue-600 mt-1">
                        • If using CSV with commas: Wrap fields containing commas in double quotes ("text, with, commas")<br/>
                        • correct_answer: A/B/C/D<br/>
                        • For 2-3 options, leave option_c/option_d empty<br/>
                        • month: Full name (e.g., "January") or number
                      </p>
                    </div>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-purple-400 transition-colors">
                      <input
                        type="file"
                        accept=".csv,.tsv,.txt"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setCsvFile(file);
                          }
                        }}
                        className="hidden"
                        id="csv-upload"
                      />
                      <label
                        htmlFor="csv-upload"
                        className="cursor-pointer flex flex-col items-center gap-2"
                      >
                        <Upload className="w-12 h-12 text-gray-400" />
                        {csvFile ? (
                          <div className="text-sm">
                            <p className="font-medium text-gray-900">{csvFile.name}</p>
                            <p className="text-gray-500">{(csvFile.size / 1024).toFixed(2)} KB</p>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-600">
                            <p className="font-medium">Click to upload CSV/TSV file</p>
                            <p className="text-xs text-gray-500">Tab-separated format</p>
                          </div>
                        )}
                      </label>
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center gap-3 mt-4">
                <button
                  onClick={handleParse}
                  disabled={parsing || (inputMode === 'text' ? !bulkText.trim() : inputMode === 'pdf' ? !pdfFile : !csvFile)}
                  className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {parsing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {inputMode === 'csv' ? 'Processing CSV...' : 'Processing with AI...'}
                    </>
                  ) : (
                    <>
                      {inputMode === 'csv' ? <Upload className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                      {inputMode === 'csv' ? 'Parse CSV' : `Parse ${inputMode === 'pdf' ? 'PDF' : 'Text'} with AI`}
                    </>
                  )}
                </button>

                {inputMode !== 'csv' && (
                  <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoResolveDuplicates}
                      onChange={(e) => setAutoResolveDuplicates(e.target.checked)}
                      className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    />
                    Auto-resolve duplicates (keep new version)
                  </label>
                )}
              </div>
            </div>

            {parsedMcqs.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-2">
                    <Check className="w-6 h-6 text-green-600" />
                    <h2 className="text-xl font-bold text-gray-900">
                      {parsedMcqs.length} MCQs Processed
                    </h2>
                  </div>
                  <button
                    onClick={handleAdd}
                    disabled={adding}
                    className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    {adding ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5" />
                        Add All to Database
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-4 max-h-[600px] overflow-y-auto">
                  {parsedMcqs.map((mcq, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                          {mcq.subject}
                        </span>
                        <span className="text-xs text-gray-500">#{idx + 1}</span>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2">{mcq.question}</h3>
                      <div className="space-y-1 mb-2">
                        {mcq.options.map((opt, oidx) => (
                          <div 
                            key={oidx}
                            className={`text-sm p-2 rounded ${oidx === mcq.correctOption ? 'bg-green-50 text-green-700 font-medium' : 'bg-white text-gray-700'}`}
                          >
                            {String.fromCharCode(65 + oidx)}. {opt}
                          </div>
                        ))}
                      </div>
                      <div className="text-xs text-gray-600 bg-white p-2 rounded">
                        <strong>Explanation:</strong> {mcq.explanation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <AlertCircle className="w-6 h-6 text-orange-600" />
              <h2 className="text-xl font-bold text-gray-900">
                {duplicates.length} Duplicates Found
              </h2>
            </div>

            <div className="space-y-4 mb-6 max-h-[500px] overflow-y-auto">
              {duplicates.map((dup, idx) => (
                <div key={idx} className="border border-orange-200 rounded-lg p-4 bg-orange-50">
                  <h3 className="font-semibold text-gray-900 mb-2">{dup.mcq.question}</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const updated = [...duplicates];
                        updated[idx].action = 'keep-new';
                        setDuplicates(updated);
                      }}
                      className={`flex-1 px-3 py-2 rounded text-sm font-medium transition-colors ${
                        dup.action === 'keep-new' 
                          ? 'bg-green-600 text-white' 
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      Keep New
                    </button>
                    <button
                      onClick={() => {
                        const updated = [...duplicates];
                        updated[idx].action = 'skip';
                        setDuplicates(updated);
                      }}
                      className={`flex-1 px-3 py-2 rounded text-sm font-medium transition-colors ${
                        dup.action === 'skip' 
                          ? 'bg-gray-600 text-white' 
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      Skip (Keep Existing)
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setDuplicates([])}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleResolveDuplicates}
                disabled={adding}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {adding ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  `Apply Changes (${duplicates.filter(d => d.action === 'keep-new').length} to add)`
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
