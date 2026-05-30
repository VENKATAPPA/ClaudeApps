'use client';

import { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, BookOpen, Scale, FileText, Building2, Filter, ChevronDown, ExternalLink, Bookmark, Share2, Loader2 } from 'lucide-react';
import { performSearch } from '@/store/slices/searchSlice';
import type { AppDispatch, RootState } from '@/store';
import ReactMarkdown from 'react-markdown';

const SCOPE_OPTIONS = [
  { id: 'Constitution', label: 'Constitution', icon: Scale, color: 'text-saffron-600' },
  { id: 'SupremeCourt', label: 'Supreme Court', icon: Building2, color: 'text-justice-navy' },
  { id: 'HighCourt', label: 'High Courts', icon: Building2, color: 'text-blue-600' },
  { id: 'Legislation', label: 'Acts & Statutes', icon: BookOpen, color: 'text-green-600' },
  { id: 'LegalPrinciples', label: 'Legal Principles', icon: FileText, color: 'text-purple-600' },
];

const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'mr', label: 'मराठी' },
  { code: 'bn', label: 'বাংলা' },
];

const EXAMPLE_QUERIES = [
  'Right to privacy under Article 21',
  'Bail conditions under BNSS 2023',
  'Directors liability under Companies Act',
  'GST input tax credit rules',
  'Domestic violence protection order procedure',
  'Environmental clearance requirements',
];

export default function SearchPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { results, isLoading, query: lastQuery, totalResults } = useSelector((s: RootState) => s.search);

  const [query, setQuery] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>(['Constitution', 'SupremeCourt']);
  const [language, setLanguage] = useState('en');
  const [showFilters, setShowFilters] = useState(false);
  const [topK, setTopK] = useState(10);
  const [expandedResult, setExpandedResult] = useState<string | null>(null);

  const handleSearch = useCallback(() => {
    if (!query.trim()) return;
    dispatch(performSearch({ query, scopes: selectedScopes, language, topK }));
  }, [query, selectedScopes, language, topK, dispatch]);

  const toggleScope = (scope: string) => {
    setSelectedScopes(prev =>
      prev.includes(scope) ? prev.filter(s => s !== scope) : [...prev, scope]
    );
  };

  return (
    <div className="max-h-screen flex flex-col">
      {/* Search Header */}
      <div className="bg-gradient-to-r from-justice-navy to-primary-800 text-white px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold font-playfair mb-2">Legal Search</h1>
          <p className="text-primary-200 text-sm mb-6">
            Semantic search across Constitution, Supreme Court judgments, Acts & Statutes
          </p>

          {/* Search Bar */}
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="Search Indian law... e.g. 'Right to fair trial'"
                className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-saffron-400"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={isLoading || !query.trim()}
              className="px-6 py-3.5 bg-saffron-500 hover:bg-saffron-600 disabled:opacity-50 text-white rounded-xl font-semibold transition-colors flex items-center gap-2"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
              Search
            </button>
          </div>

          {/* Scope Filters */}
          <div className="flex flex-wrap gap-2 mt-4">
            {SCOPE_OPTIONS.map(scope => (
              <button
                key={scope.id}
                onClick={() => toggleScope(scope.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                  selectedScopes.includes(scope.id)
                    ? 'bg-white text-justice-navy'
                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                }`}
              >
                <scope.icon className="w-3.5 h-3.5" />
                {scope.label}
              </button>
            ))}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm text-white/70 hover:bg-white/10 transition-colors"
            >
              <Filter className="w-3.5 h-3.5" />
              Advanced
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Advanced Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mt-3"
              >
                <div className="flex gap-4 items-center">
                  <div className="flex items-center gap-2">
                    <label className="text-white/70 text-sm">Language:</label>
                    <select
                      value={language}
                      onChange={e => setLanguage(e.target.value)}
                      className="bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none"
                    >
                      {LANGUAGE_OPTIONS.map(l => (
                        <option key={l.code} value={l.code} className="bg-justice-navy">{l.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-white/70 text-sm">Results:</label>
                    <select
                      value={topK}
                      onChange={e => setTopK(Number(e.target.value))}
                      className="bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none"
                    >
                      {[5, 10, 20, 50].map(n => (
                        <option key={n} value={n} className="bg-justice-navy">{n}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto px-6 py-6">

          {/* Empty State — Example Queries */}
          {!lastQuery && !isLoading && (
            <div className="text-center py-12">
              <Scale className="w-16 h-16 text-primary-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Search India's Legal Corpus
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-8">
                7M+ documents including Constitution, BNS, CPC, IPC, all High Court judgments
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {EXAMPLE_QUERIES.map(q => (
                  <button
                    key={q}
                    onClick={() => { setQuery(q); }}
                    className="text-left p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors text-sm text-gray-700 dark:text-gray-300"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading */}
          {isLoading && (
            <div className="flex flex-col items-center py-16 gap-4">
              <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
              <p className="text-gray-500">Searching across {selectedScopes.length} collections...</p>
            </div>
          )}

          {/* Results */}
          {lastQuery && !isLoading && (
            <>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {totalResults} results for <span className="font-semibold text-gray-700 dark:text-gray-200">"{lastQuery}"</span>
                </p>
              </div>

              <div className="space-y-4">
                {results.map((result, idx) => (
                  <motion.div
                    key={result.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="card hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Source badge */}
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            result.source === 'constitution' ? 'bg-saffron-100 text-saffron-700' :
                            result.source === 'supreme_court' ? 'bg-justice-navy/10 text-justice-navy' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {result.source?.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                          </span>
                          <span className="text-xs text-gray-400">
                            Score: {(result.score * 100).toFixed(0)}%
                          </span>
                          {result.metadata?.year && (
                            <span className="text-xs text-gray-400">{result.metadata.year}</span>
                          )}
                        </div>

                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2">
                          {result.title}
                        </h3>

                        <div className={`text-sm text-gray-600 dark:text-gray-400 ${expandedResult === result.id ? '' : 'line-clamp-3'}`}>
                          <ReactMarkdown>{result.content}</ReactMarkdown>
                        </div>

                        {result.content.length > 300 && (
                          <button
                            onClick={() => setExpandedResult(expandedResult === result.id ? null : result.id)}
                            className="text-xs text-primary-500 hover:text-primary-700 mt-1"
                          >
                            {expandedResult === result.id ? 'Show less' : 'Read more'}
                          </button>
                        )}

                        {result.metadata?.citations && result.metadata.citations.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {result.metadata.citations.map((c: string) => (
                              <span key={c} className="px-2 py-0.5 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded text-xs">
                                {c}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 shrink-0">
                        <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 transition-colors">
                          <Bookmark className="w-4 h-4" />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 transition-colors">
                          <Share2 className="w-4 h-4" />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 transition-colors">
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {results.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No results found. Try rephrasing your query.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
