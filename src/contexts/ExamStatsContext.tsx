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
  examProgress: Record<string, { answered: number; total: number }>;
  subjectProgress: Record<string, { answered: number; total: number }>;
}

interface ExamStatsContextType {
  stats: ExamStats | null;
  loading: boolean;
  fetchStats: () => Promise<void>;
  progress: ProgressStatus;
}

const ExamStatsContext = createContext<ExamStatsContextType | undefined>(undefined);

export function ExamStatsProvider({ children }: { children: ReactNode }) {
  const [stats, setStats] = useState<ExamStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<ProgressStatus>({ examProgress: {}, subjectProgress: {} });

  const fetchStats = async () => {
    // Don't refetch if we already have data
    if (stats && !loading) {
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
                    
                    if (sessionKey.startsWith('exam_')) {
                      combinedProgress.examProgress[sessionKey] = { answered, total: 0 };
                    } else if (sessionKey.startsWith('subject_')) {
                      combinedProgress.subjectProgress[sessionKey] = { answered, total: 0 };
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
