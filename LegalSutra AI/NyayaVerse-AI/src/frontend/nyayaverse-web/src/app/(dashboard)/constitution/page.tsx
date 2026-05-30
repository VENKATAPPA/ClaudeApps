'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Scale, Search, ChevronRight, BookOpen, MessageSquare, ExternalLink } from 'lucide-react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@/store';

const PARTS = [
  { id: 1, title: 'Part I', subtitle: 'The Union and its Territory', articles: [1, 4] },
  { id: 2, title: 'Part II', subtitle: 'Citizenship', articles: [5, 11] },
  { id: 3, title: 'Part III', subtitle: 'Fundamental Rights', articles: [12, 35] },
  { id: 4, title: 'Part IV', subtitle: 'Directive Principles', articles: [36, 51] },
  { id: 4.5, title: 'Part IVA', subtitle: 'Fundamental Duties', articles: [51] },
  { id: 5, title: 'Part V', subtitle: 'The Union', articles: [52, 151] },
  { id: 6, title: 'Part VI', subtitle: 'The States', articles: [152, 237] },
  { id: 11, title: 'Part XI', subtitle: 'Relations between Union & States', articles: [245, 263] },
  { id: 12, title: 'Part XII', subtitle: 'Finance, Property, Contracts', articles: [264, 300] },
  { id: 14, title: 'Part XIV', subtitle: 'Services under Union & States', articles: [308, 323] },
  { id: 15, title: 'Part XV', subtitle: 'Elections', articles: [324, 329] },
  { id: 18, title: 'Part XVIII', subtitle: 'Emergency Provisions', articles: [352, 360] },
  { id: 20, title: 'Part XX', subtitle: 'Amendment of the Constitution', articles: [368, 368] },
];

const LANDMARK_ARTICLES = [
  { no: 14, title: 'Right to Equality', keywords: ['equality', 'non-discrimination'] },
  { no: 19, title: 'Freedom of Speech and Expression', keywords: ['free speech', 'press freedom'] },
  { no: 21, title: 'Right to Life and Personal Liberty', keywords: ['life', 'liberty', 'privacy'] },
  { no: 32, title: 'Right to Constitutional Remedies', keywords: ['habeas corpus', 'mandamus', 'writ'] },
  { no: 226, title: 'Power of High Courts to Issue Writs', keywords: ['writ', 'high court'] },
  { no: 368, title: 'Power to Amend the Constitution', keywords: ['amendment', 'basic structure'] },
];

interface ArticleView {
  articleNumber: number;
  title: string;
  content: string;
  amendments: Array<{ year: number; description: string }>;
  keyJudgments: Array<{ case: string; year: number; principle: string }>;
}

export default function ConstitutionPage() {
  const [selectedPart, setSelectedPart] = useState<number | null>(3);
  const [articleNumber, setArticleNumber] = useState('');
  const [articleView, setArticleView] = useState<ArticleView | null>(null);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch<AppDispatch>();

  const fetchArticle = async (num: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/gateway/api/v1/search/constitution/article/${num}`);
      if (res.ok) {
        const data = await res.json();
        setArticleView(data);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full">
      {/* Left: Table of Contents */}
      <div className="w-72 bg-gray-50 dark:bg-gray-800/50 border-r border-gray-200 dark:border-gray-700 overflow-y-auto flex-shrink-0">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-3">
            <Scale className="w-5 h-5 text-saffron-500" />
            <span className="font-bold text-gray-900 dark:text-white font-playfair">Constitution of India</span>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="number"
              value={articleNumber}
              onChange={e => setArticleNumber(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && articleNumber && fetchArticle(Number(articleNumber))}
              placeholder="Go to Article..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Landmark Articles Quick Access */}
        <div className="p-3">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Landmark Articles</p>
          <div className="space-y-1">
            {LANDMARK_ARTICLES.map(a => (
              <button
                key={a.no}
                onClick={() => fetchArticle(a.no)}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors group"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-primary-600 dark:text-primary-400 w-8">Art.{a.no}</span>
                  <span className="text-sm text-gray-700 dark:text-gray-300 truncate flex-1">{a.title}</span>
                  <ChevronRight className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 p-3">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Parts</p>
          <div className="space-y-1">
            {PARTS.map(part => (
              <button
                key={part.id}
                onClick={() => setSelectedPart(part.id)}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                  selectedPart === part.id
                    ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`}
              >
                <div className="font-medium text-sm">{part.title}</div>
                <div className="text-xs text-gray-500 truncate">{part.subtitle}</div>
                <div className="text-xs text-gray-400">Art. {part.articles[0]}–{part.articles[1]}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Article View */}
      <div className="flex-1 overflow-y-auto p-6">
        {!articleView && !loading && (
          <div className="max-w-2xl mx-auto text-center py-16">
            <div className="w-20 h-20 bg-saffron-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Scale className="w-10 h-10 text-saffron-500" />
            </div>
            <h2 className="text-2xl font-bold font-playfair text-gray-900 dark:text-white mb-3">
              Constitution of India
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-8">
              The supreme law of India — 395 Articles, 12 Schedules, 104 Amendments.<br />
              Select a Part from the sidebar or enter an Article number to explore.
            </p>
            <div className="grid grid-cols-3 gap-4 text-center">
              {[['395', 'Articles'], ['12', 'Schedules'], ['104', 'Amendments']].map(([n, l]) => (
                <div key={l} className="card">
                  <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">{n}</div>
                  <div className="text-sm text-gray-500">{l}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <Scale className="w-10 h-10 text-primary-400 animate-pulse mx-auto mb-3" />
              <p className="text-gray-500">Loading Article...</p>
            </div>
          </div>
        )}

        {articleView && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-sm text-saffron-600 font-semibold">Article {articleView.articleNumber}</span>
                <h1 className="text-2xl font-bold font-playfair text-gray-900 dark:text-white">
                  {articleView.title}
                </h1>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {/* open in AI chat */}}
                  className="btn-primary text-sm flex items-center gap-1.5"
                >
                  <MessageSquare className="w-4 h-4" />
                  Ask AI
                </button>
              </div>
            </div>

            {/* Article Text */}
            <div className="prose-legal dark:prose-invert max-w-none mb-8">
              <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300 leading-relaxed">
                {articleView.content}
              </div>
            </div>

            {/* Amendments */}
            {articleView.amendments?.length > 0 && (
              <div className="mb-8">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary-500" />
                  Constitutional Amendments
                </h3>
                <div className="space-y-2">
                  {articleView.amendments.map((a, i) => (
                    <div key={i} className="flex gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                      <span className="text-sm font-bold text-primary-600 whitespace-nowrap">{a.year}</span>
                      <span className="text-sm text-gray-700 dark:text-gray-300">{a.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Judgments */}
            {articleView.keyJudgments?.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-saffron-500" />
                  Landmark Judgments
                </h3>
                <div className="space-y-3">
                  {articleView.keyJudgments.map((j, i) => (
                    <div key={i} className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white text-sm">{j.case}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{j.year}</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">{j.principle}</div>
                        </div>
                        <ExternalLink className="w-4 h-4 text-gray-400 shrink-0" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
