"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Search,
  Brain,
  Gavel,
  Star,
  ExternalLink,
  Filter,
  ChevronRight,
  Languages,
  Sparkles,
  Clock,
  BookMarked,
  Scale,
  Tag,
} from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { cn } from "@/lib/utils";
import type { AISearchResult } from "@/types";

const featuredCases: AISearchResult[] = [
  {
    id: "r1",
    title: "Puttaswamy (Retd.) v. Union of India",
    court: "Supreme Court of India",
    year: 2017,
    citation: "(2017) 10 SCC 1",
    summary: "Nine-judge bench unanimously held that right to privacy is a fundamental right under Article 21 of the Constitution. Landmark judgment for digital privacy and personal data protection.",
    relevanceScore: 98,
    keyPoints: [
      "Right to privacy is a fundamental right under Article 21",
      "Informational privacy includes right to control personal data",
      "Overruled earlier judgments that had held to the contrary",
      "Foundation for Personal Data Protection legislation",
    ],
  },
  {
    id: "r2",
    title: "Arjun Panditrao Khotkar v. Kailash Kushanrao Gorantyal",
    court: "Supreme Court of India",
    year: 2020,
    citation: "(2020) 7 SCC 1",
    summary: "Five-judge constitution bench addressed the issue of production of electronic records and certificate required under Section 65B of Indian Evidence Act.",
    relevanceScore: 94,
    keyPoints: [
      "Section 65B certificate mandatory for electronic evidence",
      "Certificate must accompany the electronic record",
      "Clarified procedural requirements for digital evidence admissibility",
    ],
  },
  {
    id: "r3",
    title: "State of UP v. Deoman Upadhyaya",
    court: "Supreme Court of India",
    year: 1960,
    citation: "AIR 1960 SC 1125",
    summary: "Constitutional bench on confessions and admissions under Indian Evidence Act. Principles for admission of statements made in custody.",
    relevanceScore: 87,
    keyPoints: [
      "Confession to be voluntary to be admissible",
      "Police officer cannot be instrument of obtaining confession",
      "Principles of fairness in criminal proceedings",
    ],
  },
];

const recentSearches = [
  "digital evidence admissibility Section 65B",
  "PMLA attachment property rights",
  "cybercrime jurisdiction India",
  "insider trading SEBI circular",
];

const legalTopics = [
  { label: "Criminal Law", count: "2.4M" },
  { label: "Corporate Law", count: "1.8M" },
  { label: "Constitutional", count: "890K" },
  { label: "Cyber Law", count: "340K" },
  { label: "Evidence Law", count: "670K" },
  { label: "PMLA / Financial", count: "450K" },
  { label: "Data Protection", count: "120K" },
  { label: "Arbitration", count: "280K" },
];

const courts = [
  "Supreme Court of India",
  "High Court of Delhi",
  "High Court of Bombay",
  "High Court of Madras",
  "High Court of Calcutta",
  "All High Courts",
];

export default function ResearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourt, setSelectedCourt] = useState("All Courts");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [searchResults, setSearchResults] = useState<AISearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("en");

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setSearched(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSearchResults(featuredCases);
    setIsSearching(false);
  };

  return (
    <AppLayout title="AI Legal Research" subtitle="Semantic search across 50M+ Indian judgments with AI-powered analysis">
      <div className="space-y-6 animate-fade-in">
        {/* Search Bar */}
        <div className="ai-panel p-6 rounded-xl">
          <div className="flex items-center gap-2 mb-4 relative">
            <Brain className="w-5 h-5 text-primary" />
            <h2 className="font-semibold">NyayaSearch — AI Legal Research Engine</h2>
            <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
              <Languages className="w-4 h-4" />
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="bg-transparent border border-border rounded px-2 py-0.5 text-xs focus:outline-none focus:border-primary/50"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="ta">தமிழ்</option>
                <option value="te">తెలుగు</option>
                <option value="mr">मराठी</option>
                <option value="bn">বাংলা</option>
              </select>
            </div>
          </div>
          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search judgments, bare acts, legal principles... e.g. 'digital evidence admissibility CCTV footage'"
              className="w-full h-12 pl-12 pr-32 bg-background/50 border border-border rounded-xl text-sm focus:outline-none focus:border-primary/50 focus:bg-background/70"
            />
            <button
              onClick={handleSearch}
              disabled={isSearching}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-60 transition-all"
            >
              {isSearching ? (
                <>
                  <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" /> AI Search
                </>
              )}
            </button>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <select
              value={selectedCourt}
              onChange={(e) => setSelectedCourt(e.target.value)}
              className="h-8 px-3 bg-muted/50 border border-border rounded-lg text-xs focus:outline-none focus:border-primary/50"
            >
              <option>All Courts</option>
              {courts.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Year from"
              value={yearFrom}
              onChange={(e) => setYearFrom(e.target.value)}
              className="h-8 w-24 px-3 bg-muted/50 border border-border rounded-lg text-xs focus:outline-none focus:border-primary/50"
            />
            <input
              type="number"
              placeholder="Year to"
              value={yearTo}
              onChange={(e) => setYearTo(e.target.value)}
              className="h-8 w-24 px-3 bg-muted/50 border border-border rounded-lg text-xs focus:outline-none focus:border-primary/50"
            />
            <div className="flex gap-1 ml-auto flex-wrap">
              {["Landmark", "Criminal", "Evidence", "Privacy", "Cyber"].map((tag) => (
                <button
                  key={tag}
                  className="px-2 py-1 rounded-full bg-white/5 border border-border text-[11px] text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="space-y-4">
            {/* Recent Searches */}
            <div className="glass-card p-4">
              <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" /> Recent Searches
              </h3>
              <div className="space-y-1">
                {recentSearches.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSearchQuery(s)}
                    className="w-full text-left text-xs text-muted-foreground hover:text-foreground p-2 rounded-lg hover:bg-white/5 transition-all line-clamp-1"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Topics */}
            <div className="glass-card p-4">
              <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-3">
                Legal Topics
              </h3>
              <div className="space-y-1.5">
                {legalTopics.map((t) => (
                  <button
                    key={t.label}
                    className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-all"
                  >
                    <span className="text-xs text-muted-foreground hover:text-foreground">
                      {t.label}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{t.count}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Saved Research */}
            <div className="glass-card p-4">
              <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <BookMarked className="w-3.5 h-3.5" /> Saved Research
              </h3>
              <p className="text-xs text-muted-foreground">3 saved research collections</p>
              <button className="mt-2 text-xs text-primary hover:underline">
                View saved →
              </button>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-3 space-y-4">
            {!searched && (
              <div>
                <h3 className="font-semibold text-sm mb-3">Featured Landmark Judgments</h3>
                <div className="space-y-3">
                  {featuredCases.map((c, i) => (
                    <SearchResultCard key={c.id} result={c} index={i} />
                  ))}
                </div>
              </div>
            )}

            {searched && !isSearching && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground">
                    <span className="text-foreground font-semibold">{searchResults.length}</span> results for "{searchQuery}"
                  </p>
                  <button className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
                    <Filter className="w-3.5 h-3.5" /> Sort by relevance
                  </button>
                </div>
                <div className="space-y-3">
                  {searchResults.map((r, i) => (
                    <SearchResultCard key={r.id} result={r} index={i} />
                  ))}
                </div>
              </div>
            )}

            {isSearching && (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="glass-card p-5 space-y-3">
                    <div className="h-4 bg-white/5 rounded shimmer-bg w-3/4" />
                    <div className="h-3 bg-white/5 rounded shimmer-bg w-1/2" />
                    <div className="h-3 bg-white/5 rounded shimmer-bg w-full" />
                    <div className="h-3 bg-white/5 rounded shimmer-bg w-4/5" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function SearchResultCard({ result, index }: { result: AISearchResult; index: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="glass-card p-5 hover:border-white/20 transition-all"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
              {result.court}
            </span>
            <span className="text-[10px] text-muted-foreground">{result.year}</span>
            <span className="text-[10px] font-mono text-muted-foreground">{result.citation}</span>
          </div>
          <h3 className="font-semibold text-sm text-foreground">{result.title}</h3>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex items-center gap-1">
            <div className="h-1.5 w-16 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full"
                style={{ width: `${result.relevanceScore}%` }}
              />
            </div>
            <span className="text-[11px] text-primary font-medium">{result.relevanceScore}%</span>
          </div>
          <button className="p-1.5 rounded hover:bg-white/5 text-muted-foreground hover:text-primary">
            <Star className="w-3.5 h-3.5" />
          </button>
          <button className="p-1.5 rounded hover:bg-white/5 text-muted-foreground hover:text-foreground">
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{result.summary}</p>

      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mb-3"
        >
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Key Legal Points
          </p>
          <ul className="space-y-1">
            {result.keyPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-foreground/80">
                <span className="text-primary mt-0.5 flex-shrink-0">•</span>
                {point}
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-primary hover:underline flex items-center gap-1"
        >
          {expanded ? "Show less" : "Show key points"}
          <ChevronRight className={cn("w-3 h-3 transition-transform", expanded && "rotate-90")} />
        </button>
        <button className="ml-auto flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 text-xs text-primary hover:bg-primary/15 transition-all">
          <Brain className="w-3 h-3" /> Analyze with AI
        </button>
      </div>
    </motion.div>
  );
}
