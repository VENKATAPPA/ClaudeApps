import React from 'react';

const STACK = [
  { layer: 'Mobile App',     tech: 'React Native 0.75 · Vision Camera · Redux Toolkit',  icon: '📱' },
  { layer: 'AI Detection',   tech: 'Python FastAPI · YOLOv8 · ONNX Runtime · OpenCV',    icon: '🤖' },
  { layer: 'Backend API',    tech: 'ASP.NET Core 8 · Dapper · SignalR · JWT',             icon: '⚙️' },
  { layer: 'Public Portal',  tech: 'React 18 · TypeScript · Tailwind · Recharts · Leaflet', icon: '🌐' },
  { layer: 'Admin Portal',   tech: 'React 18 · TypeScript · Redux · SignalR Client',       icon: '🛡️' },
  { layer: 'Database',       tech: 'SQL Server 2022 · DbUp · Spatial Indexes',             icon: '🗄️' },
  { layer: 'Infrastructure', tech: 'Azure AKS · ACR · Blob Storage · Service Bus · KeyVault', icon: '☁️' },
  { layer: 'CI/CD',          tech: 'GitHub Actions · Helm · Terraform · Trivy',            icon: '🔄' },
];

const TEAM_AREAS = [
  { area: 'AI & Computer Vision', desc: 'YOLOv8 training, custom dataset labeling for 14 road/environmental issue classes.' },
  { area: 'Mobile Development',   desc: 'React Native with offline-first architecture and real-time GPS frame capture.' },
  { area: 'Cloud Architecture',   desc: 'Azure AKS, Terraform IaC, blue/green deployments, and cost optimization.' },
  { area: 'Data Engineering',     desc: 'Spatial SQL queries, environmental scoring algorithms, and GIS heatmaps.' },
  { area: 'DevOps',               desc: 'Helm charts, multi-stage CI/CD pipelines, container security scanning.' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Hero */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-5xl mb-6">🏙️</div>
          <h1 className="text-4xl font-black text-white mb-4">About EcoRoad Vision</h1>
          <p className="text-xl text-slate-300 mb-4 max-w-2xl">
            An enterprise-grade, AI-powered road and environmental monitoring ecosystem built
            for governments, municipalities, NGOs, and citizens.
          </p>
          <p className="text-slate-400 max-w-2xl leading-relaxed">
            EcoRoad Vision combines computer vision, real-time IoT scanning, GIS mapping,
            and Azure cloud infrastructure to detect and track road damage, garbage, trees,
            and environmental issues — automatically, as volunteers ride through the city.
          </p>
        </div>
      </div>

      {/* Mission */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {[
            { icon: '🎯', title: 'Mission',  body: 'Make every road defect, garbage dump, and dying tree visible to those who can fix it — automatically and at scale.' },
            { icon: '👁️', title: 'Vision',   body: 'A city where citizen rides become continuous infrastructure audits, eliminating the blind spots in manual inspection cycles.' },
            { icon: '💡', title: 'Approach', body: 'Crowdsourced AI scanning → structured data → real-time dashboards → municipal action → closed-loop citizen notification.' },
          ].map(c => (
            <div key={c.title} className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
              <div className="text-3xl mb-3">{c.icon}</div>
              <h3 className="text-lg font-bold text-white mb-2">{c.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{c.body}</p>
            </div>
          ))}
        </div>

        {/* Technology stack */}
        <h2 className="text-2xl font-black text-white mb-6">Technology Stack</h2>
        <div className="space-y-3 mb-16">
          {STACK.map(s => (
            <div key={s.layer} className="bg-slate-900 rounded-xl border border-slate-800 p-4 flex items-start gap-4">
              <span className="text-2xl mt-0.5">{s.icon}</span>
              <div>
                <p className="font-bold text-slate-200">{s.layer}</p>
                <p className="text-slate-400 text-sm">{s.tech}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Team areas */}
        <h2 className="text-2xl font-black text-white mb-6">Engineering Focus Areas</h2>
        <div className="grid md:grid-cols-2 gap-4 mb-12">
          {TEAM_AREAS.map(t => (
            <div key={t.area} className="bg-slate-900 rounded-xl border border-slate-800 p-5">
              <p className="font-bold text-slate-200 mb-1">{t.area}</p>
              <p className="text-slate-400 text-sm">{t.desc}</p>
            </div>
          ))}
        </div>

        {/* Open source note */}
        <div className="bg-emerald-900/20 rounded-2xl border border-emerald-800/30 p-6 text-center">
          <div className="text-4xl mb-3">📦</div>
          <h3 className="text-lg font-bold text-white mb-2">Open Architecture</h3>
          <p className="text-slate-400 text-sm max-w-lg mx-auto">
            EcoRoad Vision is designed with open interfaces. The AI service, backend API,
            and all infrastructure definitions are fully documented and extensible.
            Municipal teams can deploy to any Azure region with one-click scripts.
          </p>
        </div>
      </div>
    </div>
  );
}
