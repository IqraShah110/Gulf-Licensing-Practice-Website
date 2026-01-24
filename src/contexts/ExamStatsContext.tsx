'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ExamStats {
  total: number;
  subjects: {
    Medicine: number;
    Surgery: number;
    Pediatrics: number;
    Gynae: number;
  };
  examsByYear: Record<number, Array<{ month: number; count: number }>>;
  progress?: ProgressStatus;
}

interface ProgressStatus {
  examProgress: Record<string, { answered: number; total: number; completed: boolean }>;
  subjectProgress: Record<string, { answered: number; total: number; completed: boolean }>;
}

interface ExamStatsContextType {
  stats: ExamStats | null;
  loading: boolean;
  fetchStats: (force?: boolean) => Promise<void>;
  progress: ProgressStatus;
}

const ExamStatsContext = createContext<ExamStatsContextType | undefined>(undefined);

export function ExamStatsProvider({ children }: { children: ReactNode }) {
  const [stats, setStats] = useState<ExamStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<ProgressStatus>({ examProgress: {}, subjectProgress: {} });

  const fetchStats = async (force: boolean = false) => {
    // Don't refetch if we already have data (unless forced)
    if (!force && stats && !loading) {
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('/api/exams/stats');
      const data = await response.json();
      if (response.ok) {
        setStats(data);
        
        // Merge server progress with localStorage progress
        let combinedProgress: ProgressStatus = {
          examProgress: {},
          subjectProgress: {}
        };
        
        // Add server progress if available
        if (data.progress) {
          combinedProgress = data.progress as ProgressStatus;
        }
        
        // Add localStorage progress for logged-out users or as fallback
        const localStorageKeys = Object.keys(localStorage);
        localStorageKeys.forEach(key => {
          if (key.startsWith('gulfmedexams_exam_') || key.startsWith('gulfmedexams_subject_')) {
            try {
              const progressStr = localStorage.getItem(key);
              if (progressStr) {
                const progressData = JSON.parse(progressStr);
                if (progressData && progressData.answers) {
                  const answered = Object.keys(progressData.answers).length;
                  if (answered > 0) {
                    const sessionKey = key.replace('gulfmedexams_', '');
                    const completed = progressData.completed || false;
                    
                    if (sessionKey.startsWith('exam_')) {
                      // Merge: use localStorage if server doesn't have it, or if localStorage shows completed
                      const existing = combinedProgress.examProgress[sessionKey];
                      if (!existing || completed) {
                        combinedProgress.examProgress[sessionKey] = { 
                          answered, 
                          total: existing?.total || 0, 
                          completed 
                        };
                      } else if (existing && !existing.completed) {
                        // Update answered count if localStorage has more
                        combinedProgress.examProgress[sessionKey] = {
                          ...existing,
                          answered: Math.max(existing.answered, answered)
                        };
                      }
                    } else if (sessionKey.startsWith('subject_')) {
                      // Merge: use localStorage if server doesn't have it, or if localStorage shows completed
                      const existing = combinedProgress.subjectProgress[sessionKey];
                      if (!existing || completed) {
                        combinedProgress.subjectProgress[sessionKey] = { 
                          answered, 
                          total: existing?.total || 0, 
                          completed 
                        };
                      } else if (existing && !existing.completed) {
                        // Update answered count if localStorage has more
                        combinedProgress.subjectProgress[sessionKey] = {
                          ...existing,
                          answered: Math.max(existing.answered, answered)
                        };
                      }
                    }
                  }
                }
              }
            } catch (e) {
              console.error('Error parsing localStorage data:', e);
            }
          }
        });
        
        setProgress(combinedProgress);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <ExamStatsContext.Provider value={{ stats, loading, fetchStats, progress }}>
      {children}
    </ExamStatsContext.Provider>
  );
}

export function useExamStats() {
  const context = useContext(ExamStatsContext);
  if (context === undefined) {
    throw new Error('useExamStats must be used within an ExamStatsProvider');
  }
  return context;
}
