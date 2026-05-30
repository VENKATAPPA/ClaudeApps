import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { apiService } from '../services/apiService';

interface UserStats {
  totalContributions: number;
  resolvedCount: number;
  rank: number;
  joinedAt: string;
  role: string;
}

const GRADE_THRESHOLDS = [
  { min: 500, label: 'Platinum', color: '#e0f2fe' },
  { min: 200, label: 'Gold',     color: '#fef08a' },
  { min: 50,  label: 'Silver',   color: '#e2e8f0' },
  { min: 0,   label: 'Bronze',   color: '#f59e0b' },
];

export default function ProfileScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const { totalContributions } = useAppSelector(s => s.scan);
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const data = await apiService.getProfile();
      setProfile(data);
      setStats({
        totalContributions: data.contributionScore ?? totalContributions,
        resolvedCount:  data.resolvedCount ?? 0,
        rank: data.leaderboardRank ?? 0,
        joinedAt: data.createdAt,
        role: data.role,
      });
    } catch {
      setStats({
        totalContributions,
        resolvedCount: 0,
        rank: 0,
        joinedAt: new Date().toISOString(),
        role: 'Citizen',
      });
    }
  }

  function getBadge(score: number) {
    return GRADE_THRESHOLDS.find(g => score >= g.min) ?? GRADE_THRESHOLDS[3];
  }

  async function logout() {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive',
        onPress: async () => {
          await AsyncStorage.multiRemove(['accessToken', 'refreshToken']);
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        },
      },
    ]);
  }

  const badge = getBadge(stats?.totalContributions ?? 0);
  const displayName = profile?.fullName ?? 'Citizen';
  const email = profile?.email ?? '';
  const score = stats?.totalContributions ?? 0;

  return (
    <ScrollView style={styles.container}>
      {/* Profile header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{displayName}</Text>
        {email ? <Text style={styles.email}>{email}</Text> : null}
        <View style={[styles.badge, { backgroundColor: badge.color + '20' }]}>
          <Text style={[styles.badgeText, { color: badge.color }]}>
            {badge.label} Member
          </Text>
        </View>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        {[
          { label: 'Contributions', value: score.toLocaleString() },
          { label: 'Resolved',      value: (stats?.resolvedCount ?? 0).toString() },
          { label: 'City Rank',     value: stats?.rank ? `#${stats.rank}` : '—' },
        ].map(s => (
          <View key={s.label} style={styles.statCard}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Progress to next badge */}
      <View style={styles.progressCard}>
        <Text style={styles.progressTitle}>Progress to Next Badge</Text>
        {(() => {
          const next = GRADE_THRESHOLDS.slice().reverse().find(g => score < g.min);
          if (!next) return <Text style={styles.progressMax}>You've reached Platinum! 🏆</Text>;
          const prev = GRADE_THRESHOLDS.find(g => score >= g.min)?.min ?? 0;
          const pct = Math.min(100, ((score - prev) / (next.min - prev)) * 100);
          return (
            <>
              <Text style={styles.progressSub}>
                {next.min - score} more contributions to reach {next.label}
              </Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${pct}%` }]} />
              </View>
            </>
          );
        })()}
      </View>

      {/* Menu items */}
      <View style={styles.menu}>
        {[
          { icon: '📜', label: 'Scan History',    screen: 'History' },
          { icon: '🗺️', label: 'My Reports on Map', screen: 'Map' },
          { icon: '🔔', label: 'Notifications',    screen: 'Notifications' },
          { icon: '⚙️', label: 'Settings',         screen: 'Settings' },
        ].map(item => (
          <TouchableOpacity
            key={item.label}
            style={styles.menuItem}
            onPress={() => navigation.navigate(item.screen)}
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Text style={styles.version}>SmartCity Monitor v1.0.0</Text>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { alignItems: 'center', paddingTop: 32, paddingBottom: 24, paddingHorizontal: 20 },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#10b981', justifyContent: 'center', alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 32, fontWeight: '800', color: '#fff' },
  name: { fontSize: 22, fontWeight: '800', color: '#f1f5f9', marginBottom: 4 },
  email: { fontSize: 14, color: '#64748b', marginBottom: 10 },
  badge: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 5 },
  badgeText: { fontSize: 13, fontWeight: '700' },
  statsRow: {
    flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 16,
  },
  statCard: {
    flex: 1, backgroundColor: '#1e293b', borderRadius: 16, padding: 16,
    alignItems: 'center', borderWidth: 1, borderColor: '#334155',
  },
  statValue: { fontSize: 22, fontWeight: '800', color: '#10b981' },
  statLabel: { fontSize: 11, color: '#64748b', marginTop: 2, textAlign: 'center' },
  progressCard: {
    marginHorizontal: 16, marginBottom: 16, backgroundColor: '#1e293b',
    borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#334155',
  },
  progressTitle: { fontSize: 14, fontWeight: '700', color: '#e2e8f0', marginBottom: 8 },
  progressSub: { fontSize: 12, color: '#64748b', marginBottom: 10 },
  progressMax: { fontSize: 14, color: '#10b981', fontWeight: '600' },
  progressBar: { height: 6, backgroundColor: '#334155', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#10b981', borderRadius: 3 },
  menu: { marginHorizontal: 16, marginBottom: 16 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#1e293b', borderRadius: 14, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: '#334155',
  },
  menuIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  menuLabel: { flex: 1, color: '#e2e8f0', fontSize: 15 },
  menuArrow: { color: '#475569', fontSize: 22 },
  logoutBtn: {
    marginHorizontal: 16, marginBottom: 12, backgroundColor: '#dc262620',
    borderRadius: 14, padding: 14, alignItems: 'center',
    borderWidth: 1, borderColor: '#dc262640',
  },
  logoutText: { color: '#dc2626', fontWeight: '700', fontSize: 15 },
  version: { textAlign: 'center', color: '#334155', fontSize: 11, marginBottom: 8 },
});
