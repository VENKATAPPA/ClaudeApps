import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, RefreshControl, Dimensions,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadPendingCount, syncPending } from '../store/scanSlice';
import { apiService } from '../services/apiService';

const { width } = Dimensions.get('window');

export default function DashboardScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const { pendingCount, totalContributions } = useAppSelector(s => s.scan);
  const [stats, setStats] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    dispatch(loadPendingCount());
    loadStats();
  }, [dispatch]);

  async function loadStats() {
    try {
      const data = await apiService.getDashboard();
      setStats(data);
    } catch {
      setStats({
        totalIssues: 12847, resolvedIssues: 9203,
        todayDetections: 148, environmentalScore: 72.4,
      });
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await loadStats();
    if (pendingCount > 0) await dispatch(syncPending());
    dispatch(loadPendingCount());
    setRefreshing(false);
  }

  const kpis = [
    { label: 'My Contributions', value: totalContributions, icon: '🏆', color: '#10b981' },
    { label: 'Queued (offline)',  value: pendingCount,        icon: '📦', color: '#f59e0b' },
    { label: 'City Issues',       value: stats?.totalIssues ?? '—', icon: '🔴', color: '#ef4444' },
    { label: 'Resolved Today',    value: stats?.todayDetections ?? '—', icon: '✅', color: '#22c55e' },
  ];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#10b981" />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Good morning, Rider! 👋</Text>
        <Text style={styles.subtitle}>Your city needs you. Start scanning to help!</Text>
      </View>

      {/* Scan CTA */}
      <TouchableOpacity
        style={styles.scanCta}
        onPress={() => navigation.navigate('Scanning')}
        activeOpacity={0.85}
      >
        <Text style={styles.scanCtaIcon}>📡</Text>
        <Text style={styles.scanCtaTitle}>Start Road Scanning</Text>
        <Text style={styles.scanCtaSubtitle}>AI detects issues automatically while you ride</Text>
        <View style={styles.scanCtaButton}>
          <Text style={styles.scanCtaButtonText}>Start Scanning →</Text>
        </View>
      </TouchableOpacity>

      {/* KPI grid */}
      <View style={styles.kpiGrid}>
        {kpis.map(kpi => (
          <View key={kpi.label} style={styles.kpiCard}>
            <Text style={styles.kpiIcon}>{kpi.icon}</Text>
            <Text style={[styles.kpiValue, { color: kpi.color }]}>
              {typeof kpi.value === 'number' ? kpi.value.toLocaleString() : kpi.value}
            </Text>
            <Text style={styles.kpiLabel}>{kpi.label}</Text>
          </View>
        ))}
      </View>

      {/* Offline sync notice */}
      {pendingCount > 0 && (
        <TouchableOpacity style={styles.syncBanner} onPress={() => dispatch(syncPending())}>
          <Text style={styles.syncIcon}>📶</Text>
          <Text style={styles.syncText}>{pendingCount} detection(s) pending upload. Tap to sync.</Text>
        </TouchableOpacity>
      )}

      {/* Env score */}
      <View style={styles.envCard}>
        <Text style={styles.envTitle}>🌿 City Environmental Score</Text>
        <View style={styles.envScoreRow}>
          <Text style={styles.envScore}>{stats?.environmentalScore ?? 72.4}</Text>
          <Text style={styles.envUnit}>/100</Text>
          <View style={styles.envGrade}>
            <Text style={styles.envGradeText}>B</Text>
          </View>
        </View>
        <View style={styles.envBar}>
          <View style={[styles.envBarFill, { width: `${stats?.environmentalScore ?? 72.4}%` }]} />
        </View>
        <Text style={styles.envSubtitle}>Based on road quality, cleanliness & green cover</Text>
      </View>

      {/* Quick actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          {[
            { icon: '📍', label: 'Report Issue',  screen: 'Report' },
            { icon: '🗺️', label: 'View Map',       screen: 'Map' },
            { icon: '📊', label: 'My Stats',       screen: 'Profile' },
            { icon: '📜', label: 'Scan History',   screen: 'History' },
          ].map(a => (
            <TouchableOpacity
              key={a.label}
              style={styles.actionButton}
              onPress={() => navigation.navigate(a.screen)}
            >
              <Text style={styles.actionIcon}>{a.icon}</Text>
              <Text style={styles.actionLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  greeting: { fontSize: 22, fontWeight: '800', color: '#f1f5f9', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#64748b' },
  scanCta: {
    margin: 16, borderRadius: 20,
    backgroundColor: '#10b981', padding: 20,
    alignItems: 'center',
  },
  scanCtaIcon: { fontSize: 40, marginBottom: 8 },
  scanCtaTitle: { fontSize: 20, fontWeight: '800', color: '#fff', marginBottom: 4 },
  scanCtaSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.8)', textAlign: 'center', marginBottom: 16 },
  scanCtaButton: { backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 12, paddingHorizontal: 20, paddingVertical: 8 },
  scanCtaButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8, gap: 8, paddingHorizontal: 16 },
  kpiCard: {
    width: (width - 48) / 2,
    backgroundColor: '#1e293b', borderRadius: 16,
    padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#334155',
  },
  kpiIcon: { fontSize: 24, marginBottom: 6 },
  kpiValue: { fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  kpiLabel: { fontSize: 11, color: '#64748b', marginTop: 2, textAlign: 'center' },
  syncBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: 16, marginTop: 8,
    backgroundColor: '#f59e0b20', borderRadius: 12, borderWidth: 1, borderColor: '#f59e0b40',
    padding: 12,
  },
  syncIcon: { fontSize: 18 },
  syncText: { flex: 1, color: '#f59e0b', fontSize: 13 },
  envCard: {
    margin: 16, backgroundColor: '#1e293b', borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: '#334155',
  },
  envTitle: { fontSize: 14, fontWeight: '600', color: '#94a3b8', marginBottom: 10 },
  envScoreRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, marginBottom: 10 },
  envScore: { fontSize: 40, fontWeight: '900', color: '#10b981' },
  envUnit: { fontSize: 16, color: '#64748b', paddingBottom: 6 },
  envGrade: { marginLeft: 8, backgroundColor: '#10b98120', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  envGradeText: { fontSize: 18, fontWeight: '800', color: '#10b981' },
  envBar: { height: 6, backgroundColor: '#334155', borderRadius: 3, overflow: 'hidden', marginBottom: 8 },
  envBarFill: { height: '100%', backgroundColor: '#10b981', borderRadius: 3 },
  envSubtitle: { fontSize: 11, color: '#64748b' },
  section: { paddingHorizontal: 16, marginTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#e2e8f0', marginBottom: 12 },
  actionGrid: { flexDirection: 'row', gap: 10 },
  actionButton: {
    flex: 1, backgroundColor: '#1e293b', borderRadius: 14,
    padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#334155',
  },
  actionIcon: { fontSize: 22, marginBottom: 6 },
  actionLabel: { fontSize: 11, color: '#94a3b8', textAlign: 'center' },
});
