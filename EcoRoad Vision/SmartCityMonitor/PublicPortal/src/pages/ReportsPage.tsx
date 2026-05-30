import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { submitReport } from '../store/issuesSlice';
import toast from 'react-hot-toast';

const issueTypes = [
  { value: 'Pothole',           label: 'Pothole',              icon: '🕳️' },
  { value: 'RoadCrack',         label: 'Road Crack',           icon: '⚡' },
  { value: 'BrokenRoad',        label: 'Broken Road',          icon: '🚧' },
  { value: 'GarbagePile',       label: 'Garbage Pile',         icon: '🗑️' },
  { value: 'IllegalDumping',    label: 'Illegal Dumping',      icon: '⚠️' },
  { value: 'FallenTree',        label: 'Fallen Tree',          icon: '🌳' },
  { value: 'Waterlogging',      label: 'Waterlogging',         icon: '💧' },
  { value: 'OpenManhole',       label: 'Open Manhole',         icon: '🔲' },
  { value: 'BrokenStreetlight', label: 'Broken Streetlight',   icon: '💡' },
  { value: 'TrafficSignDamage', label: 'Traffic Sign Damage',  icon: '🚦' },
  { value: 'FloodedRoad',       label: 'Flooded Road',         icon: '🌊' },
  { value: 'ConstructionDebris','label': 'Construction Debris', icon: '🏗️' },
];

export default function ReportsPage() {
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector(s => s.issues);

  const [form, setForm] = useState({
    title: '', description: '', type: '', severity: 'Medium',
    latitude: '', longitude: '', image: null as File | null,
  });
  const [locationMethod, setLocationMethod] = useState<'gps' | 'manual'>('gps');
  const [submitted, setSubmitted] = useState(false);

  const getGPS = () => {
    navigator.geolocation?.getCurrentPosition(
      pos => setForm(f => ({ ...f, latitude: String(pos.coords.latitude), longitude: String(pos.coords.longitude) })),
      () => toast.error('Unable to get GPS location. Please enter manually.')
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.type) { toast.error('Please select an issue type.'); return; }
    if (!form.latitude || !form.longitude) { toast.error('Please provide location.'); return; }

    const fd = new FormData();
    fd.append('title', form.title || form.type);
    fd.append('description', form.description);
    fd.append('type', form.type);
    fd.append('severity', form.severity);
    fd.append('latitude', form.latitude);
    fd.append('longitude', form.longitude);
    if (form.image) fd.append('image', form.image);

    try {
      await dispatch(submitReport(fd)).unwrap();
      toast.success('Issue reported successfully! Thank you for contributing.');
      setSubmitted(true);
    } catch {
      toast.error('Failed to submit. Please try again.');
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center max-w-md"
        >
          <div className="text-7xl mb-6">✅</div>
          <h2 className="text-2xl font-bold text-white mb-3">Report Submitted!</h2>
          <p className="text-slate-400 mb-8">Your report has been submitted and will be reviewed by the municipality. Thank you for helping keep the city safe!</p>
          <button onClick={() => setSubmitted(false)}
            className="px-6 py-3 bg-emerald-500 text-white rounded-xl font-semibold hover:bg-emerald-600 transition-colors">
            Report Another Issue
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Report an Issue</h1>
          <p className="text-slate-400">Help your city by reporting road damage, garbage, or other problems</p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onSubmit={handleSubmit}
          className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-8 space-y-6"
        >
          {/* Issue Type */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">Issue Type *</label>
            <div className="grid grid-cols-3 gap-2">
              {issueTypes.map(t => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, type: t.value, title: t.label }))}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-xs font-medium transition-all ${
                    form.type === t.value
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                      : 'bg-slate-700/30 border-slate-600/30 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span className="text-xl">{t.icon}</span>
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Severity */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Severity</label>
            <div className="grid grid-cols-4 gap-2">
              {['Low', 'Medium', 'High', 'Critical'].map(s => (
                <button key={s} type="button"
                  onClick={() => setForm(f => ({ ...f, severity: s }))}
                  className={`py-2 rounded-lg text-sm font-medium border transition-all ${
                    form.severity === s
                      ? s === 'Critical' ? 'bg-red-500/20 border-red-500/50 text-red-400'
                        : s === 'High'   ? 'bg-orange-500/20 border-orange-500/50 text-orange-400'
                        : s === 'Medium' ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400'
                        : 'bg-green-500/20 border-green-500/50 text-green-400'
                      : 'bg-slate-700/30 border-slate-600/30 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Description (optional)</label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={3}
              placeholder="Add more details about the issue..."
              className="w-full bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none resize-none text-sm"
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Location *</label>
            <div className="flex gap-2 mb-3">
              {(['gps', 'manual'] as const).map(m => (
                <button key={m} type="button" onClick={() => setLocationMethod(m)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                    locationMethod === m
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                      : 'bg-slate-700/30 border-slate-600/30 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {m === 'gps' ? '📍 Use GPS' : '✏️ Manual'}
                </button>
              ))}
            </div>
            {locationMethod === 'gps' ? (
              <button type="button" onClick={getGPS}
                className="w-full py-3 border-2 border-dashed border-slate-600 rounded-xl text-slate-400 hover:border-emerald-500/50 hover:text-emerald-400 transition-all text-sm">
                {form.latitude ? `📍 ${Number(form.latitude).toFixed(6)}, ${Number(form.longitude).toFixed(6)}` : '📍 Click to get current GPS location'}
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <input type="number" step="any" placeholder="Latitude"
                  value={form.latitude}
                  onChange={e => setForm(f => ({ ...f, latitude: e.target.value }))}
                  className="bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none text-sm" />
                <input type="number" step="any" placeholder="Longitude"
                  value={form.longitude}
                  onChange={e => setForm(f => ({ ...f, longitude: e.target.value }))}
                  className="bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none text-sm" />
              </div>
            )}
          </div>

          {/* Photo */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Photo (optional)</label>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-600 rounded-xl cursor-pointer hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all">
              {form.image ? (
                <span className="text-emerald-400 text-sm font-medium">📷 {form.image.name}</span>
              ) : (
                <>
                  <span className="text-3xl mb-2">📷</span>
                  <span className="text-slate-400 text-sm">Click to upload photo</span>
                  <span className="text-slate-500 text-xs mt-1">JPG, PNG up to 10MB</span>
                </>
              )}
              <input type="file" accept="image/*" className="hidden"
                onChange={e => setForm(f => ({ ...f, image: e.target.files?.[0] ?? null }))} />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white rounded-xl font-bold text-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting...</>
            ) : '📍 Submit Report'}
          </button>
        </motion.form>
      </div>
    </div>
  );
}
