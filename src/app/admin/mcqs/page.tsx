'use client';

import { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, X, Sparkles, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface Appearance {
  year: number;
  month: number;
}

interface MCQ {
  _id?: string;
  id?: string;
  question: string;
  options: string[];
  correctOption: number;
  explanation: string;
  subject: string;
  appearances: Appearance[];
  hash?: string;
  // Legacy fields for backward compatibility
  year?: number;
  month?: number;
}

const SUBJECTS = ['Medicine', 'Surgery', 'Pediatrics', 'Gynae'];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function MCQsManagerPage() {
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewingMcq, setViewingMcq] = useState<MCQ | null>(null);
  const [editingMcq, setEditingMcq] = useState<MCQ | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedMcqs, setSelectedMcqs] = useState<Set<string>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [mcqCache, setMcqCache] = useState<Map<string, MCQ>>(new Map());
  const [loadingMcqId, setLoadingMcqId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<MCQ, '_id' | 'hash'>>({
    question: '',
    options: ['', ''],
    correctOption: 0,
    explanation: '',
    subject: 'Medicine',
    appearances: [{ year: new Date().getFullYear(), month: new Date().getMonth() + 1 }],
  });

  useEffect(() => {
    fetchMcqs();
  }, []);

  useEffect(() => {
    if (modalOpen || viewModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [modalOpen, viewModalOpen]);

  const fetchMcqs = async (query?: string) => {
    try {
      setLoading(true);
      const url = query 
        ? `/api/admin/mcqs?search=${encodeURIComponent(query)}`
        : '/api/admin/mcqs';
      
      const response = await fetch(url);
      const data = await response.json();
      setMcqs(data.mcqs || []);
      setStats(data.stats || null);
    } catch (error) {
      console.error('Error fetching MCQs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMcqs(searchQuery);
  };

  const openAddModal = () => {
    setEditingMcq(null);
    setFormData({
      question: '',
      options: ['', ''],
      correctOption: 0,
      explanation: '',
      subject: 'Medicine',
      appearances: [{ year: new Date().getFullYear(), month: new Date().getMonth() + 1 }],
    });
    setModalOpen(true);
  };

  const addOption = () => {
    if (formData.options.length < 4) {
      setFormData({ ...formData, options: [...formData.options, ''] });
    }
  };

  const removeOption = (idx: number) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, i) => i !== idx);
      const newCorrectOption = formData.correctOption >= newOptions.length ? 0 : formData.correctOption;
      setFormData({ ...formData, options: newOptions, correctOption: newCorrectOption });
    }
  };

  const addAppearance = () => {
    const newAppearance = { year: new Date().getFullYear(), month: new Date().getMonth() + 1 };
    setFormData({ ...formData, appearances: [...formData.appearances, newAppearance] });
  };

  const updateAppearance = (idx: number, field: 'year' | 'month', value: number) => {
    const newAppearances = [...formData.appearances];
    newAppearances[idx] = { ...newAppearances[idx], [field]: value };
    setFormData({ ...formData, appearances: newAppearances });
  };

  const removeAppearance = (idx: number) => {
    if (formData.appearances.length > 1) {
      const newAppearances = formData.appearances.filter((_, i) => i !== idx);
      setFormData({ ...formData, appearances: newAppearances });
    }
  };

  const openEditModal = async (mcq: MCQ) => {
    const fullMcq = await fetchFullMcq(mcq);
    setEditingMcq(fullMcq);
    setFormData({
      question: fullMcq.question,
      options: fullMcq.options,
      correctOption: fullMcq.correctOption,
      explanation: fullMcq.explanation,
      subject: fullMcq.subject,
      appearances: fullMcq.appearances || (fullMcq.year && fullMcq.month ? [{ year: fullMcq.year, month: fullMcq.month }] : []),
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const url = editingMcq 
        ? '/api/admin/mcqs/update'
        : '/api/admin/mcqs/create';
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingMcq ? { ...formData, _id: editingMcq._id } : formData),
      });

      if (response.ok) {
        setModalOpen(false);
        // Update cache if editing existing MCQ
        if (editingMcq?._id) {
          const updatedMcq = { ...editingMcq, ...formData };
          setMcqCache((prev) => {
            const next = new Map(prev);
            next.set(editingMcq._id!, updatedMcq);
            return next;
          });
        }
        fetchMcqs(searchQuery || undefined);
      }
    } catch (error) {
      console.error('Error saving MCQ:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const fetchFullMcq = async (mcq: MCQ): Promise<MCQ> => {
    if (!mcq._id) return mcq;

    // Check cache first
    const cached = mcqCache.get(mcq._id);
    if (cached) return cached;

    try {
      const response = await fetch(`/api/admin/mcqs/${mcq._id}`);
      const data = await response.json();
      if (response.ok && data.mcq) {
        // Cache the full MCQ
        setMcqCache((prev) => {
          const next = new Map(prev);
          next.set(mcq._id!, data.mcq);
          return next;
        });
        return data.mcq;
      }
      return mcq;
    } catch (error) {
      console.error('Error fetching full MCQ:', error);
      return mcq;
    }
  };

  const openViewModal = async (mcq: MCQ) => {
    setViewingMcq(mcq);
    setViewModalOpen(true);

    if (!mcq._id) return;

    const cached = mcqCache.get(mcq._id);
    if (cached) {
      setViewingMcq(cached);
      return;
    }

    setLoadingMcqId(mcq._id);
    const fullMcq = await fetchFullMcq(mcq);
    setViewingMcq(fullMcq);
    setLoadingMcqId(null);
  };

  const handleEditFromView = async () => {
    if (viewingMcq) {
      setViewModalOpen(false);
      await openEditModal(viewingMcq);
    }
  };

  const handleDeleteFromView = async () => {
    if (!viewingMcq?._id) return;
    if (!confirm('Are you sure you want to delete this MCQ?')) return;

    try {
      const response = await fetch('/api/admin/mcqs/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: viewingMcq._id }),
      });

      if (response.ok) {
        setViewModalOpen(false);
        fetchMcqs(searchQuery || undefined);
      }
    } catch (error) {
      console.error('Error deleting MCQ:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this MCQ?')) return;

    try {
      const response = await fetch('/api/admin/mcqs/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: id }),
      });

      if (response.ok) {
        fetchMcqs(searchQuery || undefined);
      }
    } catch (error) {
      console.error('Error deleting MCQ:', error);
    }
  };

  const toggleSelectMcq = (id: string) => {
    const newSelected = new Set(selectedMcqs);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedMcqs(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedMcqs.size === mcqs.length) {
      setSelectedMcqs(new Set());
    } else {
      setSelectedMcqs(new Set(mcqs.map(m => m._id!)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedMcqs.size === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedMcqs.size} MCQs?`)) return;

    setBulkDeleting(true);
    try {
      // Single request to delete all selected MCQs
      const response = await fetch('/api/admin/mcqs/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(selectedMcqs) }),
      });

      const data = await response.json();
      if (response.ok) {
        setSelectedMcqs(new Set());
        fetchMcqs(searchQuery || undefined);
      } else {
        alert('Failed to delete MCQs: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error bulk deleting MCQs:', error);
      alert('Failed to delete some MCQs');
    } finally {
      setBulkDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Admin
          </Link>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">MCQs Manager</h1>
              <p className="text-gray-600">Add and manage practice questions</p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/admin/mcqs/import"
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-purple-700 text-white text-sm font-medium rounded-lg hover:from-purple-700 hover:to-purple-800 transition-all shadow-md hover:shadow-lg"
              >
                <Sparkles className="w-4 h-4" />
                Import Only
              </Link>
              <button
                onClick={openAddModal}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-medium rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg"
              >
                <Plus className="w-4 h-4" />
                Add MCQ
              </button>
            </div>
          </div>
        </div>

        {stats && (
          <div className="mb-6 grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 p-4 shadow-sm">
              <div className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">Total</div>
              <div className="text-2xl font-bold text-blue-900">{stats.total}</div>
            </div>
            {Object.entries(stats.subjects).map(([subject, count], idx) => {
              const colors = [
                { bg: 'from-purple-50 to-purple-100', border: 'border-purple-200', text: 'text-purple-600', num: 'text-purple-900' },
                { bg: 'from-green-50 to-green-100', border: 'border-green-200', text: 'text-green-600', num: 'text-green-900' },
                { bg: 'from-orange-50 to-orange-100', border: 'border-orange-200', text: 'text-orange-600', num: 'text-orange-900' },
                { bg: 'from-pink-50 to-pink-100', border: 'border-pink-200', text: 'text-pink-600', num: 'text-pink-900' }
              ][idx % 4];
              return (
                <div key={subject} className={`bg-gradient-to-br ${colors.bg} rounded-lg border ${colors.border} p-4 shadow-sm`}>
                  <div className={`text-xs font-medium ${colors.text} uppercase tracking-wide mb-1`}>{subject}</div>
                  <div className={`text-2xl font-bold ${colors.num}`}>{count as number}</div>
                </div>
              );
            })}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6 animate-pulse">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                  <div className="h-3 bg-gray-200 rounded w-16 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-12"></div>
                </div>
              ))}
            </div>
            <div className="mb-6">
              <div className="h-10 bg-white border border-gray-300 rounded w-full max-w-xl animate-pulse"></div>
            </div>
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm animate-pulse">
                <div className="flex items-start gap-3">
                  <div className="w-4 h-4 bg-gray-200 rounded mt-0.5"></div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-5 bg-gray-200 rounded w-20"></div>
                      <div className="h-4 bg-gray-200 rounded w-24"></div>
                    </div>
                    <div className="h-4 bg-gray-200 rounded w-full mb-1"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <form onSubmit={handleSearch} className="mb-6">
              <div className="relative max-w-xl">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by question, subject, or explanation..."
                  className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </form>

            {selectedMcqs.size > 0 && (
              <div className="mb-4 flex items-center justify-between bg-blue-50 border border-blue-200 rounded px-4 py-2.5">
                <span className="text-sm font-medium text-blue-900">
                  {selectedMcqs.size} MCQ{selectedMcqs.size > 1 ? 's' : ''} selected
                </span>
                <button
                  onClick={handleBulkDelete}
                  disabled={bulkDeleting}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                >
                  <Trash2 className="w-4 h-4" />
                  {bulkDeleting ? 'Deleting...' : 'Delete Selected'}
                </button>
              </div>
            )}

          <div className="grid gap-4">
            {mcqs.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200 shadow-sm">
                <p className="text-gray-600">No MCQs found</p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-1">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedMcqs.size === mcqs.length && mcqs.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs font-medium text-gray-700">Select All</span>
                  </label>
                </div>
                {mcqs.map((mcq) => {
                  const subjectColors = {
                    'Medicine': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
                    'Surgery': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
                    'Pediatrics': { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
                    'Gynae': { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' }
                  }[mcq.subject] || { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
                  
                  return (
                  <div 
                    key={mcq._id} 
                    className="bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all shadow-sm"
                  >
                    <div className="flex items-start gap-3 p-4">
                      <input
                        type="checkbox"
                        checked={selectedMcqs.has(mcq._id!)}
                        onChange={() => toggleSelectMcq(mcq._id!)}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <div 
                        onClick={() => openViewModal(mcq)}
                        className="flex-1 cursor-pointer min-w-0"
                      >
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className={`px-2.5 py-1 ${subjectColors.bg} ${subjectColors.text} border ${subjectColors.border} rounded-md text-xs font-semibold`}>
                            {mcq.subject}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {(mcq.appearances || [{ year: mcq.year, month: mcq.month }]).map((app, idx) => (
                              <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                                {MONTHS[(app.month || mcq.month!) - 1]} {app.year || mcq.year}
                              </span>
                            ))}
                          </div>
                          {mcq.id && (
                            <span className="text-xs text-gray-400 font-mono">#{typeof mcq.id === 'string' ? mcq.id.slice(0, 8) : mcq.id}</span>
                          )}
                        </div>
                        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 leading-relaxed">{mcq.question}</h3>
                      </div>
                    </div>
                  </div>
                  );
                })
                }
              </>
            )}
          </div>
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-5 my-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                {editingMcq ? 'Edit MCQ' : 'Add New MCQ'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Question *
                </label>
                <textarea
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  required
                  rows={2}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-medium text-gray-700">
                    Options * ({formData.options.length})
                  </label>
                  <div className="flex gap-1">
                    {formData.options.length < 4 && (
                      <button
                        type="button"
                        onClick={addOption}
                        className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                      >
                        + Add
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {formData.options.map((option, idx) => (
                    <div key={idx} className="flex gap-1">
                      <div className="flex-1">
                        <div className="flex items-center gap-1 mb-1">
                          <span className="text-xs font-medium text-gray-600">{String.fromCharCode(65 + idx)}</span>
                          {formData.options.length > 2 && (
                            <button
                              type="button"
                              onClick={() => removeOption(idx)}
                              className="text-red-500 hover:text-red-700 text-xs"
                            >
                              ×
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...formData.options];
                            newOptions[idx] = e.target.value;
                            setFormData({ ...formData, options: newOptions });
                          }}
                          required
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Correct Option *
                  </label>
                  <select
                    value={formData.correctOption}
                    onChange={(e) => setFormData({ ...formData, correctOption: parseInt(e.target.value) })}
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {formData.options.map((_, idx) => (
                      <option key={idx} value={idx}>
                        {String.fromCharCode(65 + idx)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Subject *
                  </label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {SUBJECTS.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Explanation *
                </label>
                <textarea
                  value={formData.explanation}
                  onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                  required
                  rows={2}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-medium text-gray-700">
                    Appearances * ({formData.appearances.length})
                  </label>
                  <button
                    type="button"
                    onClick={addAppearance}
                    className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                  >
                    + Add Appearance
                  </button>
                </div>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {formData.appearances.map((app, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          value={app.year}
                          onChange={(e) => updateAppearance(idx, 'year', parseInt(e.target.value))}
                          min="2000"
                          max="2100"
                          required
                          placeholder="Year"
                          className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <select
                          value={app.month}
                          onChange={(e) => updateAppearance(idx, 'month', parseInt(e.target.value))}
                          required
                          className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {MONTHS.map((month, monthIdx) => (
                            <option key={monthIdx} value={monthIdx + 1}>
                              {month}
                            </option>
                          ))}
                        </select>
                      </div>
                      {formData.appearances.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeAppearance(idx)}
                          className="text-red-500 hover:text-red-700 px-2 py-1"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="flex-1 px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Saving...' : (editingMcq ? 'Update' : 'Add')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View MCQ Modal */}
      {viewModalOpen && viewingMcq && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-3 flex justify-between items-center">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-xs font-medium">
                  {viewingMcq.subject}
                </span>
                {(viewingMcq.appearances || [{ year: viewingMcq.year, month: viewingMcq.month }]).map((app, idx) => (
                  <span key={idx} className="text-xs text-gray-400">
                    {MONTHS[(app.month || viewingMcq.month!) - 1]} {app.year || viewingMcq.year}
                  </span>
                ))}
              </div>
              <button
                onClick={() => setViewModalOpen(false)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <h3 className="text-base font-semibold text-gray-900 leading-relaxed">{viewingMcq.question}</h3>

              {loadingMcqId === viewingMcq._id || !Array.isArray(viewingMcq.options) ? (
                <div className="py-10">
                  <div className="flex items-center justify-center gap-3 text-gray-600">
                    <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                    <span className="text-sm">Loading full question…</span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    {viewingMcq.options.map((option, idx) => (
                      <div 
                        key={idx} 
                        className={`flex items-start gap-2 p-2.5 rounded-lg text-sm ${
                          idx === viewingMcq.correctOption 
                            ? 'bg-green-50 border border-green-200' 
                            : 'bg-gray-50'
                        }`}
                      >
                        <span className="font-medium text-gray-600 mt-0.5">{String.fromCharCode(65 + idx)}.</span>
                        <span className={idx === viewingMcq.correctOption ? 'text-green-700 font-medium flex-1' : 'text-gray-700 flex-1'}>
                          {option}
                        </span>
                        {idx === viewingMcq.correctOption && (
                          <span className="text-[10px] font-semibold text-green-600 bg-green-100 px-1.5 py-0.5 rounded">
                            ✓
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Explanation</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{viewingMcq.explanation}</p>
                  </div>
                </>
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-5 py-3 flex gap-2">
              <button
                onClick={handleEditFromView}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                onClick={handleDeleteFromView}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}