'use client'

import { useState, useCallback } from 'react'
import { useAppSelector, useAppDispatch } from '@/store/hooks'
import { analyzeCase, analyzeCaseDocument, clearAnalysis, type CaseAnalysisResult } from '@/store/slices/caseAnalysisSlice'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Brain, Upload, FileText, AlertTriangle, CheckCircle, TrendingUp,
  Scale, Loader2, ChevronDown, ChevronUp, BookOpen, Award, AlertCircle, X
} from 'lucide-react'
import toast from 'react-hot-toast'

const CASE_TYPES = ['Criminal', 'Civil', 'Constitutional', 'FamilyLaw', 'LaborLaw', 'PropertyDispute',
  'ConsumerForum', 'TaxDispute', 'IntellectualProperty', 'ArbitrationDispute']

function ProbabilityGauge({ value, label, color }: { value: number; label: string; color: string }) {
  const pct = Math.round(value * 100)
  const getColor = (p: number, c: string) => {
    if (c === 'risk') return p > 70 ? '#ef4444' : p > 40 ? '#f59e0b' : '#22c55e'
    return p > 60 ? '#22c55e' : p > 40 ? '#f59e0b' : '#ef4444'
  }
  const barColor = getColor(pct, color)

  return (
    <div className="card p-4 text-center">
      <div className="relative w-20 h-20 mx-auto mb-2">
        <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
          <path className="fill-none stroke-gray-200 dark:stroke-gray-700" strokeWidth="3" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          <path
            className="fill-none transition-all duration-1000"
            stroke={barColor}
            strokeWidth="3"
            strokeDasharray={`${pct}, 100`}
            strokeLinecap="round"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold text-gray-900 dark:text-white">{pct}%</span>
        </div>
      </div>
      <p className="text-xs font-medium text-gray-600 dark:text-gray-400">{label}</p>
    </div>
  )
}

function RiskBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    Critical: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    High: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    Low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  }
  return <span className={`badge ${colors[level] || colors.Medium}`}>{level}</span>
}

export default function CaseAnalysisPage() {
  const dispatch = useAppDispatch()
  const { currentAnalysis, isLoading, uploadProgress, error } = useAppSelector(state => state.caseAnalysis)
  const [form, setForm] = useState({ caseTitle: '', caseType: 'Criminal', caseDescription: '', sections: '', courtLevel: '' })
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [expandedSection, setExpandedSection] = useState<string | null>('positive')
  const [inputMode, setInputMode] = useState<'form' | 'upload'>('form')

  const onDrop = useCallback((accepted: File[]) => {
    const valid = accepted.filter(f => f.size <= 50 * 1024 * 1024)
    if (valid.length < accepted.length) toast.error('Some files exceed 50MB limit')
    setUploadedFiles(prev => [...prev, ...valid].slice(0, 5))
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'application/pdf': ['.pdf'], 'image/*': ['.jpg', '.jpeg', '.png', '.tiff'] },
    maxSize: 50 * 1024 * 1024,
  })

  const handleAnalyze = async () => {
    if (!form.caseTitle || !form.caseDescription) {
      toast.error('Please fill in the case title and description')
      return
    }

    if (uploadedFiles.length > 0) {
      const formData = new FormData()
      uploadedFiles.forEach(f => formData.append('file', f))
      formData.append('metadata', JSON.stringify({
        caseTitle: form.caseTitle, caseType: form.caseType,
        caseDescription: form.caseDescription,
        sections: form.sections.split(',').map(s => s.trim()).filter(Boolean),
        courtLevel: form.courtLevel,
      }))
      await dispatch(analyzeCaseDocument(formData))
    } else {
      await dispatch(analyzeCase({
        caseTitle: form.caseTitle, caseType: form.caseType,
        caseDescription: form.caseDescription,
        sections: form.sections.split(',').map(s => s.trim()).filter(Boolean),
        courtLevel: form.courtLevel,
      }))
    }
  }

  const toggle = (section: string) => setExpandedSection(prev => prev === section ? null : section)

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-header flex items-center gap-2">
            <Brain className="w-6 h-6 text-primary-600" /> AI Case Analysis Engine
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            GPT-4o powered analysis with winning probability, risk assessment, and similar judgments
          </p>
        </div>
        {currentAnalysis && (
          <button onClick={() => dispatch(clearAnalysis())} className="btn-secondary text-sm gap-2">
            <X className="w-4 h-4" /> New Analysis
          </button>
        )}
      </div>

      {!currentAnalysis ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input form */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card p-6">
              {/* Mode tabs */}
              <div className="flex gap-2 mb-6">
                <button onClick={() => setInputMode('form')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${inputMode === 'form' ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                  Manual Input
                </button>
                <button onClick={() => setInputMode('upload')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${inputMode === 'upload' ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
                  Upload Documents
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Case Title *</label>
                    <input
                      value={form.caseTitle}
                      onChange={e => setForm(f => ({ ...f, caseTitle: e.target.value }))}
                      placeholder="e.g., State vs Ramesh Kumar - Murder Case"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Case Type *</label>
                    <select
                      value={form.caseType}
                      onChange={e => setForm(f => ({ ...f, caseType: e.target.value }))}
                      className="input-field"
                    >
                      {CASE_TYPES.map(t => <option key={t} value={t}>{t.replace(/([A-Z])/g, ' $1').trim()}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Court Level</label>
                    <select
                      value={form.courtLevel}
                      onChange={e => setForm(f => ({ ...f, courtLevel: e.target.value }))}
                      className="input-field"
                    >
                      <option value="">Select court...</option>
                      <option>Supreme Court</option>
                      <option>High Court</option>
                      <option>Sessions Court</option>
                      <option>Magistrate Court</option>
                      <option>District Court</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Applicable Sections</label>
                    <input
                      value={form.sections}
                      onChange={e => setForm(f => ({ ...f, sections: e.target.value }))}
                      placeholder="e.g., Section 302 IPC, Section 34 IPC, Article 21"
                      className="input-field"
                    />
                    <p className="text-xs text-gray-400 mt-1">Separate multiple sections with commas</p>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Case Description *</label>
                    <textarea
                      value={form.caseDescription}
                      onChange={e => setForm(f => ({ ...f, caseDescription: e.target.value }))}
                      rows={6}
                      placeholder="Describe the facts of the case, charges, evidence, and relevant circumstances in detail. The more detail you provide, the more accurate the AI analysis will be."
                      className="input-field resize-none"
                    />
                    <p className="text-xs text-gray-400 mt-1">{form.caseDescription.length} chars — minimum 100 recommended</p>
                  </div>
                </div>

                {/* File upload */}
                {(inputMode === 'upload' || uploadedFiles.length > 0) && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Upload Documents (Optional)</label>
                    <div
                      {...getRootProps()}
                      className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors
                        ${isDragActive ? 'border-primary-500 bg-primary-50 dark:bg-primary-950' : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'}`}
                    >
                      <input {...getInputProps()} />
                      <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {isDragActive ? 'Drop files here...' : 'Drag & drop FIR, Petition, Judgment, Evidence (PDF/Image)'}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">Max 5 files · 50MB each</p>
                    </div>
                    {uploadedFiles.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {uploadedFiles.map((f, i) => (
                          <div key={i} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <FileText className="w-4 h-4 text-primary-500 flex-shrink-0" />
                            <span className="text-sm text-gray-700 dark:text-gray-300 flex-1 truncate">{f.name}</span>
                            <span className="text-xs text-gray-400">{(f.size / 1024 / 1024).toFixed(1)}MB</span>
                            <button onClick={() => setUploadedFiles(files => files.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {error && (
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
                  </div>
                )}

                <button
                  onClick={handleAnalyze}
                  disabled={isLoading || !form.caseTitle || !form.caseDescription}
                  className="w-full btn-primary py-3 text-base gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      {uploadProgress > 0 ? `Analyzing... ${uploadProgress}%` : 'AI Analysis in Progress...'}
                    </>
                  ) : (
                    <><Brain className="w-5 h-5" /> Analyze with AI</>
                  )}
                </button>
                {isLoading && uploadProgress > 0 && (
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                    <div className="bg-primary-500 h-1.5 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Info sidebar */}
          <div className="space-y-4">
            <div className="card p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <Brain className="w-4 h-4 text-primary-600" /> What AI Analyzes
              </h3>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                {['Winning probability score', 'Bail probability (criminal)', 'Settlement likelihood', 'Risk factors & mitigation', 'Similar landmark judgments', 'Missing evidence gaps', 'Constitutional conflicts', 'Legal recommendations'].map(item => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <Upload className="w-4 h-4 text-primary-600" /> Supported Documents
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {['FIR', 'Petition', 'Judgment', 'Contract', 'Affidavit', 'Legal Notice', 'Bail Order', 'Chargesheet'].map(d => (
                  <span key={d} className="badge-primary text-xs">{d}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Analysis Results */
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Probability scores */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <ProbabilityGauge value={currentAnalysis.winningProbability} label="Winning Probability" color="win" />
            {currentAnalysis.bailProbability !== undefined && currentAnalysis.bailProbability !== null && (
              <ProbabilityGauge value={currentAnalysis.bailProbability} label="Bail Probability" color="bail" />
            )}
            <ProbabilityGauge value={currentAnalysis.settlementProbability} label="Settlement Probability" color="settle" />
            <ProbabilityGauge value={currentAnalysis.overallRiskScore} label="Risk Score" color="risk" />
          </div>

          {/* Confidence + processing time */}
          <div className="card p-4 flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-primary-600" />
              <span className="text-sm text-gray-600 dark:text-gray-400">AI Confidence:</span>
              <span className="font-bold text-gray-900 dark:text-white">{Math.round(currentAnalysis.confidenceScore * 100)}%</span>
            </div>
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Analysis Time:</span>
              <span className="font-bold text-gray-900 dark:text-white">{(currentAnalysis.processingTimeMs / 1000).toFixed(1)}s</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Similar Judgments Found:</span>
              <span className="font-bold text-gray-900 dark:text-white">{currentAnalysis.similarJudgments.length}</span>
            </div>
          </div>

          {/* AI Summary */}
          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Scale className="w-5 h-5 text-primary-600" /> AI Case Summary
            </h3>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{currentAnalysis.aiSummary}</p>
          </div>

          {/* Legal Points */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Positive points */}
            <div className="card overflow-hidden">
              <button
                onClick={() => toggle('positive')}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <h3 className="font-semibold text-green-700 dark:text-green-400 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Positive Legal Points ({currentAnalysis.positivePoints.length})
                </h3>
                {expandedSection === 'positive' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <AnimatePresence>
                {expandedSection === 'positive' && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="px-4 pb-4 space-y-3">
                      {currentAnalysis.positivePoints.map((pt, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center flex-shrink-0 text-xs font-bold text-green-700 dark:text-green-300">{i + 1}</div>
                          <div>
                            <p className="text-sm text-gray-700 dark:text-gray-300">{pt.point}</p>
                            {pt.section && <span className="badge-primary text-xs mt-1">{pt.section}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Negative points */}
            <div className="card overflow-hidden">
              <button
                onClick={() => toggle('negative')}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <h3 className="font-semibold text-red-700 dark:text-red-400 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Negative Legal Points ({currentAnalysis.negativePoints.length})
                </h3>
                {expandedSection === 'negative' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <AnimatePresence>
                {expandedSection === 'negative' && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="px-4 pb-4 space-y-3">
                      {currentAnalysis.negativePoints.map((pt, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center flex-shrink-0 text-xs font-bold text-red-700 dark:text-red-300">{i + 1}</div>
                          <div>
                            <p className="text-sm text-gray-700 dark:text-gray-300">{pt.point}</p>
                            {pt.section && <span className="badge-danger text-xs mt-1">{pt.section}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Risk Factors */}
          {currentAnalysis.riskFactors.length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" /> Risk Factors
              </h3>
              <div className="space-y-3">
                {currentAnalysis.riskFactors.map((r, i) => (
                  <div key={i} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                    <div className="flex items-center gap-2 mb-1.5">
                      <RiskBadge level={r.level} />
                      <p className="font-medium text-sm text-gray-900 dark:text-white">{r.factor}</p>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{r.description}</p>
                    {r.mitigation && <p className="text-xs text-green-600 dark:text-green-400 mt-1.5 flex items-start gap-1">
                      <CheckCircle className="w-3 h-3 flex-shrink-0 mt-0.5" /> {r.mitigation}
                    </p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Similar Judgments */}
          {currentAnalysis.similarJudgments.length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary-600" /> Similar Judgments
              </h3>
              <div className="space-y-3">
                {currentAnalysis.similarJudgments.map((j, i) => (
                  <div key={i} className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-sm text-gray-900 dark:text-white">{j.caseTitle}</p>
                      <span className="badge-primary text-xs flex-shrink-0">{Math.round(j.similarity * 100)}% match</span>
                    </div>
                    <p className="text-xs text-primary-600 dark:text-primary-400 mt-1">{j.citation}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{j.relevance}</p>
                    <p className="text-xs font-medium mt-1.5">
                      <span className="text-gray-500">Outcome: </span>
                      <span className="text-gray-700 dark:text-gray-300">{j.outcome}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {currentAnalysis.recommendations.length > 0 && (
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" /> AI Recommendations
              </h3>
              <div className="space-y-2">
                {currentAnalysis.recommendations.map((r, i) => (
                  <div key={i} className="flex gap-2.5 p-2.5 rounded-lg bg-green-50 dark:bg-green-950">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-gray-700 dark:text-gray-300">{r}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  )
}
