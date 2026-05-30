'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { FileText, Scale, Shield, Handshake, AlertTriangle, ClipboardList, Download, Copy, RefreshCw, Loader2, CheckCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiClient } from '@/lib/api-client';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const DOCUMENT_TYPES = [
  { id: 'bail_application', label: 'Bail Application', icon: Shield, description: 'Application for bail in criminal matters', color: 'blue' },
  { id: 'legal_notice', label: 'Legal Notice', icon: AlertTriangle, description: 'Formal legal notice to a party', color: 'orange' },
  { id: 'affidavit', label: 'Affidavit', icon: ClipboardList, description: 'Sworn statement of facts', color: 'green' },
  { id: 'nda', label: 'NDA / Confidentiality', icon: Shield, description: 'Non-disclosure agreement', color: 'purple' },
  { id: 'contract', label: 'Service Contract', icon: Handshake, description: 'General service agreement', color: 'teal' },
  { id: 'vakalatnama', label: 'Vakalatnama', icon: Scale, description: 'Power of attorney for legal representation', color: 'saffron' },
  { id: 'fir', label: 'FIR Draft', icon: FileText, description: 'First Information Report template', color: 'red' },
  { id: 'plaint', label: 'Civil Plaint', icon: Scale, description: 'Plaint for civil court filing', color: 'indigo' },
];

const draftSchema = z.object({
  documentType: z.string().min(1),
  clientName: z.string().min(2, 'Client name required'),
  opposingParty: z.string().optional(),
  jurisdiction: z.string().min(2, 'Jurisdiction required'),
  facts: z.string().min(50, 'Please provide at least 50 characters of facts'),
  reliefSought: z.string().optional(),
  additionalContext: z.string().optional(),
});

type DraftFormData = z.infer<typeof draftSchema>;

export default function DraftingPage() {
  const [selectedType, setSelectedType] = useState<string>('bail_application');
  const [draftedDocument, setDraftedDocument] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const textAreaRef = useRef<HTMLDivElement>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<DraftFormData>({
    resolver: zodResolver(draftSchema),
    defaultValues: { documentType: 'bail_application' },
  });

  const onSubmit = async (data: DraftFormData) => {
    setIsLoading(true);
    setDraftedDocument('');
    try {
      const res = await apiClient.post('/api/v1/chat/draft', {
        ...data,
        documentType: selectedType,
      });
      setDraftedDocument(res.data.document);
    } catch {
      setDraftedDocument('Failed to generate document. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(draftedDocument);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([draftedDocument], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedType}-draft.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedDocType = DOCUMENT_TYPES.find(d => d.id === selectedType);

  return (
    <div className="flex h-full">
      {/* Left: Form */}
      <div className="w-96 flex-shrink-0 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
        <div className="p-5">
          <div className="flex items-center gap-2 mb-5">
            <FileText className="w-5 h-5 text-primary-500" />
            <h1 className="font-bold text-gray-900 dark:text-white text-lg font-playfair">AI Legal Drafting</h1>
          </div>

          {/* Document Type Grid */}
          <div className="grid grid-cols-2 gap-2 mb-5">
            {DOCUMENT_TYPES.map(dt => (
              <button
                key={dt.id}
                onClick={() => setSelectedType(dt.id)}
                className={`p-3 rounded-xl border-2 text-left transition-all ${
                  selectedType === dt.id
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                }`}
              >
                <dt.icon className={`w-5 h-5 mb-1 ${selectedType === dt.id ? 'text-primary-600' : 'text-gray-400'}`} />
                <div className={`text-xs font-semibold ${selectedType === dt.id ? 'text-primary-700 dark:text-primary-300' : 'text-gray-700 dark:text-gray-300'}`}>
                  {dt.label}
                </div>
              </button>
            ))}
          </div>

          {selectedDocType && (
            <div className="mb-5 p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <p className="text-sm text-blue-700 dark:text-blue-300">{selectedDocType.description}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <input type="hidden" {...register('documentType')} value={selectedType} />

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Client / Petitioner Name *</label>
              <input
                {...register('clientName')}
                className="input-field"
                placeholder="e.g., Rajesh Kumar Sharma"
              />
              {errors.clientName && <p className="text-red-500 text-xs mt-1">{errors.clientName.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Opposing Party</label>
              <input
                {...register('opposingParty')}
                className="input-field"
                placeholder="e.g., State of Maharashtra"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Jurisdiction / Court *</label>
              <input
                {...register('jurisdiction')}
                className="input-field"
                placeholder="e.g., Sessions Court, Mumbai"
              />
              {errors.jurisdiction && <p className="text-red-500 text-xs mt-1">{errors.jurisdiction.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Facts & Circumstances *</label>
              <textarea
                {...register('facts')}
                rows={5}
                className="input-field resize-none"
                placeholder="Describe the relevant facts in detail..."
              />
              {errors.facts && <p className="text-red-500 text-xs mt-1">{errors.facts.message}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Relief Sought</label>
              <textarea
                {...register('reliefSought')}
                rows={2}
                className="input-field resize-none"
                placeholder="What relief are you seeking?"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Additional Context</label>
              <textarea
                {...register('additionalContext')}
                rows={2}
                className="input-field resize-none"
                placeholder="Any other relevant information..."
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Drafting...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  Generate Draft
                </>
              )}
            </button>
          </form>

          <p className="text-xs text-gray-400 mt-3 text-center">
            AI drafts require review by a qualified advocate before filing.
          </p>
        </div>
      </div>

      {/* Right: Document Preview */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Toolbar */}
        {draftedDocument && (
          <div className="flex items-center justify-between px-6 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {selectedDocType?.label} — Draft Ready
              </span>
            </div>
            <div className="flex gap-2">
              <button onClick={handleCopy} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 transition-colors">
                {copied ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button onClick={handleDownload} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 transition-colors">
                <Download className="w-4 h-4" />
                Download
              </button>
              <button onClick={() => setDraftedDocument('')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 transition-colors">
                <RefreshCw className="w-4 h-4" />
                New Draft
              </button>
            </div>
          </div>
        )}

        {/* Document Content */}
        <div ref={textAreaRef} className="flex-1 overflow-y-auto p-8">
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
              <p className="text-gray-500">AI is drafting your document...</p>
              <p className="text-xs text-gray-400">Applying Indian legal standards and jurisdiction rules</p>
            </div>
          )}

          {!isLoading && !draftedDocument && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <FileText className="w-20 h-20 text-gray-200 dark:text-gray-700 mb-6" />
              <h2 className="text-xl font-semibold text-gray-400 dark:text-gray-500 mb-2">
                Your document will appear here
              </h2>
              <p className="text-gray-400 dark:text-gray-500 text-sm max-w-sm">
                Fill in the form and click "Generate Draft" to create a legally-formatted document
                following Indian court standards.
              </p>
            </div>
          )}

          {draftedDocument && !isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-3xl mx-auto"
            >
              <div className="prose-legal dark:prose-invert max-w-none bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-10 font-serif leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {draftedDocument}
                </ReactMarkdown>
              </div>

              <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl">
                <div className="flex gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-700 dark:text-amber-400">
                    <strong>Disclaimer:</strong> This AI-generated draft is for reference purposes only.
                    Review and authenticate with a qualified advocate before filing in any court of law.
                    NyayaVerse AI does not constitute legal advice.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
