'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Flag, CheckCircle, XCircle, ArrowRight, Loader2, AlertTriangle, Check, X } from 'lucide-react';

interface AIStats {
  total: number;
  aiReviewed: number;
  humanReviewed: number;
  notReviewed: number;
  flagged: number;
}

interface AILog {
  _id: string;
  action: string;
  mcqId: number;
  question: string;
  performedBy: string;
  timestamp: string;
  splitCount?: number;
  changes?: any;
}

interface LogSummary {
  deleted: number;
  subjectChanged: number;
  resolved: number;
  split: number;
  total: number;
}

interface FlaggedMCQ {
  _id: string;
  id: number;
  question: string;
  subject: string;
  options: { [key: string]: string };
  correctAnswer: string;
  aiSuggestedSubject?: string;
  aiSuggestedQuestion?: string;
  aiSuggestedOptions?: { [key: string]: string };
  aiRemarks?: string;
  aiSuggestedAction?: 'EDIT' | 'DELETE' | 'SPLIT';
  flagReason?: string;
  aiSplitQuestions?: Array<{
    question: string;
    options: { [key: string]: string };
    correctAnswer: string;
    explanation: string;
    subject: string;
  }>;
}

export default function AIOperationsPage() {
  const [activeTab, setActiveTab] = useState<'scan' | 'review'>('scan');
  const [stats, setStats] = useState<AIStats>({ total: 0, aiReviewed: 0, humanReviewed: 0, notReviewed: 0, flagged: 0 });
  const [loading, setLoading] = useState(true);
  const [loadingContent, setLoadingContent] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [flaggedMCQs, setFlaggedMCQs] = useState<FlaggedMCQ[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [modalType, setModalType] = useState<'success' | 'error'>('success');
  const [processingMCQ, setProcessingMCQ] = useState<string | null>(null);
  const [expandedMCQ, setExpandedMCQ] = useState<string | null>(null);
  const [splitPreviewMCQ, setSplitPreviewMCQ] = useState<FlaggedMCQ | null>(null);
  const [logs, setLogs] = useState<AILog[]>([]);
  const [logSummary, setLogSummary] = useState<LogSummary>({ deleted: 0, subjectChanged: 0, resolved: 0, split: 0, total: 0 });
  const [showKeepConfirm, setShowKeepConfirm] = useState(false);
  const [mcqToKeep, setMcqToKeep] = useState<string | null>(null);
  const [statsTimerPaused, setStatsTimerPaused] = useState(false);

  useEffect(() => {
    fetchStats();
    
    // Refresh stats every 90 seconds when on scan tab and not paused
    const interval = setInterval(() => {
      if (activeTab === 'scan' && !statsTimerPaused) {
        fetchStats();
      }
    }, 90000);
    
    return () => clearInterval(interval);
  }, [activeTab, statsTimerPaused]);

  useEffect(() => {
    if (activeTab === 'review') {
      fetchFlaggedMCQs();
    }
  }, [activeTab]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/ai/stats');
      const data = await response.json();
      if (response.ok) {
        setStats(data);
        // Also update logs from the combined response
        if (data.logs) {
          setLogs(data.logs);
          setLogSummary(data.logSummary || { deleted: 0, subjectChanged: 0, resolved: 0, split: 0, total: 0 });
        }
      }
    } catch (error) {
      console.error('Error fetching AI stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    // This function is kept for backward compatibility but now does nothing
    // since logs are fetched with stats
  };

  const fetchFlaggedMCQs = async () => {
    try {
      setLoadingContent(true);
      const response = await fetch('/api/admin/ai/flagged');
      const data = await response.json();
      if (response.ok) {
        setFlaggedMCQs(data.mcqs || []);
      }
    } catch (error) {
      console.error('Error fetching flagged MCQs:', error);
    } finally {
      setLoadingContent(false);
    }
  };

  const handleScan = async () => {
    try {
      setScanning(true);
      setStatsTimerPaused(true); // Pause auto-refresh timer
      
      const response = await fetch('/api/admin/ai/scan', {
        method: 'POST',
      });
      const data = await response.json();
      
      if (response.ok) {
        // Update stats from scan response
        if (data.stats) {
          setStats(data.stats);
        } else {
          fetchStats(); // Fallback if stats not included
        }
        
        setModalType('success');
        setModalMessage(`Successfully scanned ${data.scanned} MCQs. ${data.flagged} flagged for review.`);
        setShowModal(true);
        
        // Resume timer after successful scan
        setStatsTimerPaused(false);
      } else {
        setModalType('error');
        setModalMessage(data.error || 'Failed to scan MCQs');
        setShowModal(true);
        
        // Resume timer on error
        setStatsTimerPaused(false);
      }
    } catch (error) {
      console.error('Error scanning MCQs:', error);
      setModalType('error');
      setModalMessage('An error occurred while scanning');
      setShowModal(true);
      
      // Resume timer on error
      setStatsTimerPaused(false);
    } finally {
      setScanning(false);
    }
  };

  const handleAcceptEditChanges = async (mcq: FlaggedMCQ) => {
    try {
      setProcessingMCQ(mcq._id);
      
      const updates: any = { flagged: false };
      
      // Apply all suggested changes
      if (mcq.aiSuggestedSubject && mcq.aiSuggestedSubject !== mcq.subject) {
        updates.subject = mcq.aiSuggestedSubject;
      }
      if (mcq.aiSuggestedQuestion && mcq.aiSuggestedQuestion !== mcq.question) {
        updates.question = mcq.aiSuggestedQuestion;
      }
      if (mcq.aiSuggestedOptions) {
        // Convert object to array format for storage
        updates.options = ['A', 'B', 'C', 'D'].map(key => mcq.aiSuggestedOptions?.[key] || '').filter(opt => opt);
      }
      
      const response = await fetch('/api/admin/ai/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mcqId: mcq._id, updates }),
      });

      if (response.ok) {
        // Remove from local list
        setFlaggedMCQs(prev => prev.filter(m => m._id !== mcq._id));
        // Update local count
        setStats(prev => ({ ...prev, flagged: Math.max(0, prev.flagged - 1) }));
      }
    } catch (error) {
      console.error('Error accepting edit changes:', error);
    } finally {
      setProcessingMCQ(null);
    }
  };

  const handleResolveFlag = async (mcqId: string, action: 'keep' | 'delete') => {
    try {
      setProcessingMCQ(mcqId);
      const response = await fetch('/api/admin/ai/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          mcqId, 
          action,
          updates: { flagged: false }
        }),
      });

      if (response.ok) {
        // Remove from local list
        setFlaggedMCQs(prev => prev.filter(m => m._id !== mcqId));
        // Update local count
        setStats(prev => ({ ...prev, flagged: Math.max(0, prev.flagged - 1) }));
      }
    } catch (error) {
      console.error('Error resolving flag:', error);
    } finally {
      setProcessingMCQ(null);
    }
  };

  const handleSplitMCQ = async (mcq: FlaggedMCQ) => {
    if (!mcq.aiSplitQuestions || mcq.aiSplitQuestions.length === 0) return;
    
    try {
      setProcessingMCQ(mcq._id);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      const response = await fetch('/api/admin/ai/split', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({ 
          originalMcqId: mcq._id,
          splitQuestions: mcq.aiSplitQuestions
        }),
      });

      clearTimeout(timeoutId);

      let data: any = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (response.ok) {
        setSplitPreviewMCQ(null);
        // Remove from local list
        setFlaggedMCQs(prev => prev.filter(m => m._id !== mcq._id));
        // Update local count
        setStats(prev => ({ ...prev, flagged: Math.max(0, prev.flagged - 1) }));
      } else {
        setModalType('error');
        setModalMessage(data?.error || 'Failed to split MCQ');
        setShowModal(true);
      }
    } catch (error) {
      console.error('Error splitting MCQ:', error);
      setModalType('error');
      setModalMessage(
        error instanceof DOMException && error.name === 'AbortError'
          ? 'Split timed out. Please try again.'
          : 'An error occurred while splitting'
      );
      setShowModal(true);
    } finally {
      setProcessingMCQ(null);
    }
  };

  const handleKeepOriginalClick = (mcqId: string) => {
    setMcqToKeep(mcqId);
    setShowKeepConfirm(true);
  };

  const confirmKeepOriginal = async () => {
    if (!mcqToKeep) return;
    
    setShowKeepConfirm(false);
    await handleResolveFlag(mcqToKeep, 'keep');
    setMcqToKeep(null);
  };

  const handleBulkAcceptEdits = async () => {
    const editMCQs = flaggedMCQs.filter(mcq => mcq.aiSuggestedAction === 'EDIT');
    
    if (editMCQs.length === 0) return;
    
    try {
      setLoadingContent(true);
      
      // Single API call to backend
      const response = await fetch('/api/admin/ai/bulk-accept-edits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          mcqIds: editMCQs.map(mcq => mcq._id) 
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setModalType('success');
        setModalMessage(data.message || `Updated ${data.updated} MCQs`);
        setShowModal(true);
        // Remove all EDIT MCQs from local list
        const editMCQIds = new Set(editMCQs.map(m => m._id));
        setFlaggedMCQs(prev => prev.filter(m => !editMCQIds.has(m._id)));
        // Update local count
        setStats(prev => ({ ...prev, flagged: Math.max(0, prev.flagged - editMCQs.length) }));
      } else {
        const data = await response.json();
        setModalType('error');
        setModalMessage(data.error || 'Failed to accept edits');
        setShowModal(true);
      }

    } catch (error) {
      console.error('Error bulk accepting edits:', error);
      setModalType('error');
      setModalMessage('An error occurred while accepting edits');
      setShowModal(true);
    } finally {
      setLoadingContent(false);
    }
  };

  const handleRescan = async (mcqId: string) => {
    try {
      setProcessingMCQ(mcqId);
      const response = await fetch('/api/admin/ai/rescan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mcqId }),
      });

      const data = await response.json();
      
      if (response.ok) {
        if (data.stillFlagged) {
          // Update the specific MCQ in place
          setFlaggedMCQs(prev => prev.map(mcq => 
            mcq._id === mcqId ? { ...mcq, ...data.mcq } : mcq
          ));
        } else {
          // Remove from list if no longer flagged
          setFlaggedMCQs(prev => prev.filter(mcq => mcq._id !== mcqId));
        }
        
        // Update stats
        fetchStats();
      }
    } catch (error) {
      console.error('Error rescanning MCQ:', error);
    } finally {
      setProcessingMCQ(null);
    }
  };

  return (
    <div className="min-h-screen bg-white pb-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-12">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">AI Operations</h1>
              <p className="text-sm text-gray-600">AI-powered quality control for MCQs</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('scan')}
            className={`px-6 py-3 font-semibold transition-colors relative ${
              activeTab === 'scan'
                ? 'text-purple-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Scan
            {activeTab === 'scan' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab('review')}
            className={`px-6 py-3 font-semibold transition-colors relative ${
              activeTab === 'review'
                ? 'text-purple-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Flagged
            {stats.flagged > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {stats.flagged}
              </span>
            )}
            {activeTab === 'review' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600"></div>
            )}
          </button>
        </div>

        {/* Scan Tab */}
        {activeTab === 'scan' && (
          <div>
            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-3">
                <div className="text-xs font-medium text-blue-700 mb-1">Total</div>
                <div className="text-xl sm:text-2xl font-bold text-blue-900">{stats.total.toLocaleString()}</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-3">
                <div className="text-xs font-medium text-green-700 mb-1">AI Review</div>
                <div className="text-xl sm:text-2xl font-bold text-green-900">{stats.aiReviewed.toLocaleString()}</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-3">
                <div className="text-xs font-medium text-purple-700 mb-1">Human</div>
                <div className="text-xl sm:text-2xl font-bold text-purple-900">{stats.humanReviewed.toLocaleString()}</div>
              </div>
            </div>

            {/* Secondary Stats */}
            <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-4">
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-3">
                <div className="text-xs font-medium text-orange-700 mb-1">Pending</div>
                <div className="text-xl sm:text-2xl font-bold text-orange-900">{stats.notReviewed.toLocaleString()}</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-lg p-3">
                <div className="text-xs font-medium text-red-700 mb-1">Flagged</div>
                <div className="text-xl sm:text-2xl font-bold text-red-900">{stats.flagged.toLocaleString()}</div>
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 mb-4">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs sm:text-sm font-semibold text-purple-900 mb-1">AI Scanning Process</h3>
                  <ul className="text-xs sm:text-sm text-purple-800 space-y-0.5">
                    <li>• Processes 30 unreviewed MCQs per scan</li>
                    <li>• Checks completeness and subject accuracy</li>
                    <li>• Flags issues for manual review</li>
                  </ul>
                </div>
              </div>
            </div>
            {/* AI Operations Summary */}
            {logSummary.total > 0 && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
                <h3 className="text-xs font-semibold text-gray-900 mb-2">Recent Operations</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="bg-white rounded p-2 border border-gray-200">
                    <div className="text-xs text-gray-600">Deleted</div>
                    <div className="text-lg font-bold text-red-600">{logSummary.deleted}</div>
                  </div>
                  <div className="bg-white rounded p-2 border border-gray-200">
                    <div className="text-xs text-gray-600">Edited</div>
                    <div className="text-lg font-bold text-green-600">{logSummary.subjectChanged}</div>
                  </div>
                  <div className="bg-white rounded p-2 border border-gray-200">
                    <div className="text-xs text-gray-600">Split</div>
                    <div className="text-lg font-bold text-purple-600">{logSummary.split}</div>
                  </div>
                  <div className="bg-white rounded p-2 border border-gray-200">
                    <div className="text-xs text-gray-600">Resolved</div>
                    <div className="text-lg font-bold text-blue-600">{logSummary.resolved}</div>
                  </div>
                </div>
              </div>
            )}
            {/* Scan Button */}
            {stats.notReviewed > 0 && (
              <div className="flex justify-center">
                <button
                  onClick={handleScan}
                  disabled={scanning}
                  className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-lg shadow-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
                >
                  {scanning ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Scanning...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Scan 30 MCQs
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Flagged Tab */}
        {activeTab === 'review' && (
          <div>
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold text-gray-900">Flagged MCQs ({stats.flagged})</h2>
                {flaggedMCQs.filter(mcq => mcq.aiSuggestedAction === 'EDIT').length > 0 && (
                  <button
                    onClick={handleBulkAcceptEdits}
                    disabled={loadingContent}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {loadingContent ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Accept All Edits ({flaggedMCQs.filter(mcq => mcq.aiSuggestedAction === 'EDIT').length})
                      </>
                    )}
                  </button>
                )}
              </div>
              <p className="text-sm text-gray-600">Review and resolve AI-flagged questions</p>
            </div>

            {loadingContent ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
              </div>
            ) : flaggedMCQs.length === 0 ? (
              <div className="text-center py-16">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">All Clear!</h3>
                <p className="text-gray-600">No flagged MCQs to review</p>
              </div>
            ) : (
              <div className="space-y-3">
                {flaggedMCQs.map((mcq) => (
                  <div key={mcq._id} className="bg-white border border-gray-200 rounded-xl p-4 relative">
                    {processingMCQ === mcq._id && (
                      <div className="absolute inset-0 bg-white/80 rounded-xl flex items-center justify-center z-10">
                        <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      {/* Left Column - Question & Details */}
                      <div className="lg:col-span-9">
                        {/* Header */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-gray-500">ID: {mcq.id}</span>
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-medium rounded">
                              {mcq.subject}
                            </span>
                            {mcq.aiSuggestedAction && (
                              <span className={`px-2 py-0.5 text-xs font-semibold rounded ${
                                mcq.aiSuggestedAction === 'DELETE' 
                                  ? 'bg-red-50 text-red-700' 
                                  : mcq.aiSuggestedAction === 'SPLIT'
                                  ? 'bg-purple-50 text-purple-700'
                                  : 'bg-green-50 text-green-700'
                              }`}>
                                {mcq.aiSuggestedAction}
                              </span>
                            )}
                          </div>
                          <Flag className="w-4 h-4 text-red-500" />
                        </div>

                        {/* Question */}
                        <p className="text-sm text-gray-900 font-medium mb-3 leading-relaxed">{mcq.question}</p>

                        {/* Show MCQ Options Button */}
                        <button
                          onClick={() => setExpandedMCQ(expandedMCQ === mcq._id ? null : mcq._id)}
                          className="text-xs text-blue-600 hover:text-blue-700 font-medium mb-3"
                        >
                          {expandedMCQ === mcq._id ? 'Hide' : 'Show'} MCQ Options
                        </button>

                        {/* MCQ Options (Expandable) */}
                        {expandedMCQ === mcq._id && (
                          <div className="space-y-1.5 mb-3 bg-gray-50 rounded-lg p-3">
                            {['A', 'B', 'C', 'D'].map((key) => 
                              mcq.options[key] ? (
                                <div key={key} className="flex items-start gap-2">
                                  <span className={`text-xs font-semibold px-1.5 py-0.5 rounded flex-shrink-0 ${
                                    key === mcq.correctAnswer 
                                      ? 'bg-green-500 text-white ring-2 ring-green-600' 
                                      : 'bg-gray-200 text-gray-700'
                                  }`}>
                                    {key}
                                  </span>
                                  <span className={`text-xs ${
                                    key === mcq.correctAnswer ? 'text-gray-900 font-medium' : 'text-gray-800'
                                  }`}>{mcq.options[key]}</span>
                                </div>
                              ) : null
                            )}
                          </div>
                        )}

                        {/* AI Remarks */}
                        {mcq.aiRemarks && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2 mb-2">
                            <p className="text-[10px] font-semibold text-yellow-900 uppercase tracking-wide mb-1">AI Remarks</p>
                            <p className="text-xs text-yellow-800 leading-relaxed">{mcq.aiRemarks}</p>
                          </div>
                        )}

                        {/* Subject Change Suggestion */}
                        {mcq.aiSuggestedSubject && mcq.aiSuggestedSubject !== mcq.subject && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 mb-2">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-medium text-blue-900">Suggested:</span>
                              <span className="px-2 py-0.5 bg-white border border-blue-200 rounded font-medium text-blue-900">
                                {mcq.subject}
                              </span>
                              <ArrowRight className="w-3 h-3 text-blue-600" />
                              <span className="px-2 py-0.5 bg-blue-600 text-white rounded font-medium">
                                {mcq.aiSuggestedSubject}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Question Improvement Suggestion */}
                        {mcq.aiSuggestedQuestion && mcq.aiSuggestedQuestion !== mcq.question && (
                          <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 mb-2">
                            <p className="text-[10px] font-semibold text-emerald-900 uppercase tracking-wide mb-2">Improved Question</p>
                            <div className="space-y-2">
                              <div>
                                <p className="text-[9px] font-medium text-gray-500 mb-0.5">Current:</p>
                                <p className="text-xs text-gray-700 leading-relaxed line-through opacity-70">{mcq.question}</p>
                              </div>
                              <div>
                                <p className="text-[9px] font-medium text-emerald-700 mb-0.5">Suggested:</p>
                                <p className="text-xs text-emerald-900 font-medium leading-relaxed">{mcq.aiSuggestedQuestion}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Options Improvement Suggestion */}
                        {mcq.aiSuggestedOptions && (
                          <div className="bg-teal-50 border border-teal-200 rounded-lg px-3 py-2 mb-2">
                            <p className="text-[10px] font-semibold text-teal-900 uppercase tracking-wide mb-2">Improved Options</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <p className="text-[9px] font-medium text-gray-500 mb-1">Current:</p>
                                <div className="space-y-1">
                                  {['A', 'B', 'C', 'D'].map((key) => 
                                    mcq.options[key] ? (
                                      <div key={key} className="flex items-start gap-1.5">
                                        <span className={`text-[10px] font-semibold px-1 py-0.5 rounded flex-shrink-0 ${
                                          key === mcq.correctAnswer
                                            ? 'bg-green-500 text-white ring-2 ring-green-600'
                                            : 'bg-gray-200 text-gray-700'
                                        }`}>
                                          {key}
                                        </span>
                                        <span className={`text-[10px] ${
                                          key === mcq.correctAnswer ? 'text-gray-900 font-medium' : 'text-gray-700'
                                        } line-through opacity-70`}>{mcq.options[key]}</span>
                                      </div>
                                    ) : (
                                      <div key={key} className="flex items-start gap-1.5">
                                        <span className="text-[10px] font-semibold px-1 py-0.5 bg-red-100 text-red-700 rounded flex-shrink-0">
                                          {key}
                                        </span>
                                        <span className="text-[10px] text-red-600 italic">Missing</span>
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                              <div>
                                <p className="text-[9px] font-medium text-teal-700 mb-1">Suggested:</p>
                                <div className="space-y-1">
                                  {['A', 'B', 'C', 'D'].map((key) => 
                                    mcq.aiSuggestedOptions?.[key] ? (
                                      <div key={key} className="flex items-start gap-1.5">
                                        <span className={`text-[10px] font-semibold px-1 py-0.5 rounded flex-shrink-0 ${
                                          key === mcq.correctAnswer
                                            ? 'bg-green-500 text-white ring-2 ring-green-600'
                                            : 'bg-teal-600 text-white'
                                        }`}>
                                          {key}
                                        </span>
                                        <span className={`text-[10px] font-medium ${
                                          key === mcq.correctAnswer ? 'text-green-900' : 'text-teal-900'
                                        }`}>{mcq.aiSuggestedOptions[key]}</span>
                                      </div>
                                    ) : null
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Right Column - Flag Reason & Actions */}
                      <div className="lg:col-span-3 flex flex-col gap-3">
                        {/* Flag Reason */}
                        {mcq.flagReason && (
                          <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                            <p className="text-[10px] font-semibold text-red-900 uppercase tracking-wide mb-1">Flag Reason</p>
                            <p className="text-xs text-red-800 leading-relaxed">{mcq.flagReason}</p>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => handleRescan(mcq._id)}
                            disabled={processingMCQ === mcq._id}
                            className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Rescan
                          </button>
                          <button
                            onClick={() => handleKeepOriginalClick(mcq._id)}
                            disabled={processingMCQ === mcq._id}
                            className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 text-xs font-medium rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Keep Original
                          </button>
                          {mcq.aiSuggestedAction === 'SPLIT' ? (
                            <button
                              onClick={() => setSplitPreviewMCQ(mcq)}
                              disabled={processingMCQ === mcq._id}
                              className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Preview Split
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                if (mcq.aiSuggestedAction === 'DELETE') {
                                  handleResolveFlag(mcq._id, 'delete');
                                } else if (mcq.aiSuggestedAction === 'EDIT') {
                                  handleAcceptEditChanges(mcq);
                                } else {
                                  handleResolveFlag(mcq._id, 'keep');
                                }
                              }}
                              disabled={processingMCQ === mcq._id}
                              className={`w-full px-4 py-2 text-white text-xs font-medium rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                                mcq.aiSuggestedAction === 'DELETE'
                                  ? 'bg-red-600 hover:bg-red-700'
                                  : 'bg-green-600 hover:bg-green-700'
                              }`}
                            >
                              {mcq.aiSuggestedAction === 'DELETE' ? 'Delete Question' : 'Accept Change'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Scanning Modal */}
      {scanning && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-white animate-spin" />
              </div>
              <div className="text-center">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Scanning MCQs</h3>
                <p className="text-gray-600 text-sm">AI is reviewing questions. This may take a minute...</p>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-500 to-pink-600 h-full animate-pulse" style={{ width: '100%' }}></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Result Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              {modalType === 'success' ? (
                <CheckCircle className="w-8 h-8 text-green-500" />
              ) : (
                <XCircle className="w-8 h-8 text-red-500" />
              )}
              <h3 className="text-xl font-bold text-gray-900">
                {modalType === 'success' ? 'Scan Complete' : 'Scan Failed'}
              </h3>
            </div>
            <p className="text-gray-700 mb-6">{modalMessage}</p>
            <button
              onClick={() => setShowModal(false)}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Split Preview Modal */}
      {splitPreviewMCQ && splitPreviewMCQ.aiSplitQuestions && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-200 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Split Preview</h3>
                    <p className="text-xs text-gray-500">{splitPreviewMCQ.aiSplitQuestions.length} questions detected</p>
                  </div>
                </div>
                <button onClick={() => setSplitPreviewMCQ(null)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="px-6 py-4 space-y-4">
              {splitPreviewMCQ.aiSplitQuestions.map((q, idx) => (
                <div key={idx} className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-bold text-purple-600">Question {idx + 1}</span>
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-medium rounded">
                      {q.subject}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-900 mb-3">{q.question}</p>
                  <div className="space-y-1.5 mb-3">
                    {['A', 'B', 'C', 'D'].map((key) => 
                      q.options[key] ? (
                        <div key={key} className="flex items-start gap-2">
                          <span className={`text-xs font-semibold px-1.5 py-0.5 rounded flex-shrink-0 ${
                            key === q.correctAnswer 
                              ? 'bg-green-500 text-white ring-2 ring-green-600' 
                              : 'bg-gray-200 text-gray-700'
                          }`}>
                            {key}
                          </span>
                          <span className={`text-xs ${
                            key === q.correctAnswer ? 'text-gray-900 font-medium' : 'text-gray-800'
                          }`}>{q.options[key]}</span>
                        </div>
                      ) : null
                    )}
                  </div>
                  <div className="bg-white rounded-lg p-3 border border-gray-200">
                    <p className="text-xs text-gray-600"><span className="font-semibold">Explanation:</span> {q.explanation}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-gray-200 rounded-b-2xl flex gap-3">
              <button
                onClick={() => setSplitPreviewMCQ(null)}
                className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleSplitMCQ(splitPreviewMCQ)}
                disabled={processingMCQ === splitPreviewMCQ._id}
                className="flex-1 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                {processingMCQ === splitPreviewMCQ._id ? 'Splitting...' : `Split into ${splitPreviewMCQ.aiSplitQuestions.length} Questions`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keep Original Confirmation Modal */}
      {showKeepConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Keep Original?</h3>
                <p className="text-sm text-gray-600">Confirm you want to keep this MCQ as-is</p>
              </div>
            </div>
            <p className="text-gray-700 mb-6 text-sm">
              This will mark the MCQ as reviewed and remove it from the flagged list. The AI suggestions will be ignored.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowKeepConfirm(false);
                  setMcqToKeep(null);
                }}
                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmKeepOriginal}
                className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
