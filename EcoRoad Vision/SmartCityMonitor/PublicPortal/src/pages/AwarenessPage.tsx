import React from 'react';

const TIPS = [
  {
    icon: '🚲',
    title: 'Scan While You Ride',
    body: 'Enable automatic scanning in the SmartCity app while cycling or riding. Your camera silently detects issues in real time — no effort required.',
  },
  {
    icon: '📸',
    title: 'Photograph and Report',
    body: 'See a pothole, overflowing bin, or fallen tree? Tap "Report Issue" and snap a photo. AI auto-classifies it and routes it to the right department.',
  },
  {
    icon: '🌿',
    title: 'Adopt a Tree',
    body: 'Register as a tree guardian for trees near your home. You\'ll receive alerts when trees near you need attention and earn contribution points.',
  },
  {
    icon: '🏆',
    title: 'Earn Recognition',
    body: 'Top contributors appear on the city leaderboard and receive digital badges. Governments use contribution data to identify active citizen zones.',
  },
  {
    icon: '📡',
    title: 'Works Offline',
    body: 'No signal? No problem. The app queues detections locally and syncs when you\'re back online — nothing is lost.',
  },
  {
    icon: '🔔',
    title: 'Stay Informed',
    body: 'Get push notifications when issues you reported are assigned, in progress, or resolved. Close the feedback loop.',
  },
];

const FAQ = [
  {
    q: 'Is my location data private?',
    a: 'Location is only captured for issue GPS tagging. We do not store continuous location history. Your GPS is only active when the scan session is running.',
  },
  {
    q: 'How does AI detection work?',
    a: 'The app processes camera frames locally using a YOLOv8 model. Only detected issues (not raw video) are sent to our servers. No video leaves your device.',
  },
  {
    q: 'What happens after I report an issue?',
    a: 'Your report enters the city\'s queue. A supervisor assigns it to the relevant department. You receive a push notification at each status change.',
  },
  {
    q: 'Can I report issues without the mobile app?',
    a: 'Yes — use the "Report Issue" page on this website. Manual reports go through the same pipeline as AI-detected ones.',
  },
  {
    q: 'What devices are supported?',
    a: 'Android 10+ and iOS 14+. The mobile app requires camera permissions for scanning. Map and reporting work on any browser.',
  },
];

export default function AwarenessPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-950 to-slate-950 py-24 px-6">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="text-6xl mb-6">🌍</div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
            Be the Change Your City Needs
          </h1>
          <p className="text-xl text-emerald-300 mb-8">
            Every ride. Every scan. Every report. Together we build a smarter, cleaner city.
          </p>
          <a
            href="/reports"
            className="inline-block bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-8 py-4 rounded-2xl transition-colors text-lg"
          >
            Report an Issue Now
          </a>
        </div>
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, #10b981 0%, transparent 60%)' }} />
      </div>

      {/* How to contribute */}
      <div className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-black text-white text-center mb-2">How You Can Help</h2>
        <p className="text-slate-400 text-center mb-12">Six simple ways to make an impact today</p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TIPS.map(tip => (
            <div
              key={tip.title}
              className="bg-slate-900 rounded-2xl p-6 border border-slate-800 hover:border-emerald-800 transition-colors"
            >
              <div className="text-4xl mb-4">{tip.icon}</div>
              <h3 className="text-lg font-bold text-white mb-2">{tip.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{tip.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Impact stats */}
      <div className="bg-emerald-900/20 border-y border-emerald-800/30 py-12 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '12,847', label: 'Issues Detected' },
            { value: '9,203',  label: 'Issues Resolved' },
            { value: '4,210',  label: 'Active Volunteers' },
            { value: '72.4',   label: 'Env. Score' },
          ].map(s => (
            <div key={s.label}>
              <p className="text-3xl font-black text-emerald-400">{s.value}</p>
              <p className="text-slate-400 text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-black text-white text-center mb-10">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {FAQ.map(item => (
            <details
              key={item.q}
              className="bg-slate-900 rounded-2xl border border-slate-800 group"
            >
              <summary className="px-6 py-4 cursor-pointer list-none flex items-center justify-between text-slate-200 font-medium hover:text-white">
                {item.q}
                <span className="text-emerald-400 group-open:rotate-180 transition-transform text-xl">›</span>
              </summary>
              <p className="px-6 pb-5 text-slate-400 text-sm leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-2xl mx-auto px-6 pb-20 text-center">
        <h2 className="text-2xl font-black text-white mb-3">Ready to get started?</h2>
        <p className="text-slate-400 mb-6">Download the SmartCity Monitor app and start making a difference on your next ride.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <a href="#" className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-6 py-3 rounded-xl transition-colors">
            📱 Get Android App
          </a>
          <a href="#" className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-6 py-3 rounded-xl transition-colors">
            🍎 Get iOS App
          </a>
        </div>
      </div>
    </div>
  );
}
