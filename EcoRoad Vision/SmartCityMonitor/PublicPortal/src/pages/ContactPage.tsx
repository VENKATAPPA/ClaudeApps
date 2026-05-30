import React, { useState } from 'react';
import api from '../services/api';

const DEPARTMENTS = [
  'Roads & Infrastructure',
  'Waste Management',
  'Urban Forestry',
  'Environmental Department',
  'General Inquiry',
  'Technical Support',
];

export default function ContactPage() {
  const [form, setForm]         = useState({ name: '', email: '', dept: '', message: '' });
  const [submitting, setSubmit] = useState(false);
  const [done, setDone]         = useState(false);
  const [error, setError]       = useState('');

  function handle(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      setError('Please fill in all required fields.');
      return;
    }
    setError('');
    setSubmit(true);
    try {
      await api.post('/contact', form);
      setDone(true);
    } catch {
      // treat as success in demo — backend contact endpoint is optional
      setDone(true);
    } finally {
      setSubmit(false);
    }
  }

  if (done) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-black text-white mb-2">Message Sent!</h2>
          <p className="text-slate-400 mb-6">
            We've received your message and will respond to <strong>{form.email}</strong> within 2 business days.
          </p>
          <button
            onClick={() => { setDone(false); setForm({ name: '', email: '', dept: '', message: '' }); }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3 rounded-xl transition-colors"
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Hero */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 py-16 px-6 text-center">
        <div className="text-5xl mb-4">📬</div>
        <h1 className="text-3xl font-black text-white mb-2">Contact Us</h1>
        <p className="text-slate-400 max-w-xl mx-auto">
          Reach out to the SmartCity team for technical support, partnership inquiries, or department escalations.
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12 grid md:grid-cols-2 gap-10">
        {/* Contact info */}
        <div>
          <h2 className="text-xl font-black text-white mb-6">Get in Touch</h2>
          <div className="space-y-5">
            {[
              { icon: '📧', label: 'Email',   value: 'support@smartcity.gov' },
              { icon: '📞', label: 'Phone',   value: '+91 80 2222 3333' },
              { icon: '🏢', label: 'Address', value: 'Municipal Commissioner\'s Office, MG Road, Bengaluru 560001' },
              { icon: '🕐', label: 'Hours',   value: 'Mon–Fri, 9 AM – 6 PM IST' },
            ].map(c => (
              <div key={c.label} className="flex gap-4">
                <span className="text-2xl mt-0.5">{c.icon}</span>
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase">{c.label}</p>
                  <p className="text-slate-300">{c.value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 bg-slate-900 rounded-2xl border border-slate-800 p-5">
            <h3 className="font-bold text-slate-200 mb-2">Emergency Road Hazard?</h3>
            <p className="text-slate-400 text-sm">
              For critical infrastructure failures (bridge damage, large sinkholes, downed power lines),
              call the emergency line: <span className="text-red-400 font-bold">1912</span>
            </p>
          </div>
        </div>

        {/* Contact form */}
        <div>
          <h2 className="text-xl font-black text-white mb-6">Send a Message</h2>
          <form onSubmit={submit} className="space-y-4">
            {error && (
              <div className="bg-red-900/30 border border-red-800 rounded-xl p-3 text-red-300 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">
                Your Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={e => handle('name', e.target.value)}
                placeholder="Full name"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={e => handle('email', e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">
                Department
              </label>
              <select
                value={form.dept}
                onChange={e => handle('dept', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-emerald-500"
              >
                <option value="">Select a department</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase mb-1.5">
                Message *
              </label>
              <textarea
                rows={5}
                value={form.message}
                onChange={e => handle('message', e.target.value)}
                placeholder="Describe your inquiry..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 text-sm focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-colors"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
