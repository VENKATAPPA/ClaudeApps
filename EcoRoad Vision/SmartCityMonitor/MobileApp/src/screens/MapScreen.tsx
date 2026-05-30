import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, Dimensions,
} from 'react-native';
import MapView, { Marker, Heatmap, PROVIDER_GOOGLE } from 'react-native-maps';
import { apiService } from '../services/apiService';
import type { HeatmapPoint } from '../types';

const SEVERITY_COLORS: Record<string, string> = {
  Critical: '#dc2626',
  High: '#f97316',
  Medium: '#eab308',
  Low: '#22c55e',
};

export default function MapScreen() {
  const mapRef = useRef<MapView>(null);
  const [issues, setIssues] = useState<any[]>([]);
  const [heatmap, setHeatmap] = useState<HeatmapPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'pins' | 'heat'>('pins');
  const [selected, setSelected] = useState<any | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [issueData, heatData] = await Promise.all([
        apiService.getIssues({ pageSize: 200 }),
        apiService.getHeatmap(),
      ]);
      setIssues(issueData.items ?? []);
      setHeatmap(heatData ?? []);
    } catch {
      // offline — show empty map
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      {loading && (
        <View style={styles.loader}>
          <ActivityIndicator color="#10b981" size="large" />
        </View>
      )}

      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: 12.9716,
          longitude: 77.5946,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        }}
        showsUserLocation
        showsMyLocationButton
        mapType="standard"
      >
        {mode === 'pins' && issues.map(issue => (
          <Marker
            key={issue.id}
            coordinate={{ latitude: issue.latitude, longitude: issue.longitude }}
            pinColor={SEVERITY_COLORS[issue.severity] ?? '#6366f1'}
            onPress={() => setSelected(issue)}
            title={issue.issueType}
            description={issue.severity}
          />
        ))}

        {mode === 'heat' && heatmap.length > 0 && (
          <Heatmap
            points={heatmap.map(p => ({
              latitude: p.lat,
              longitude: p.lng,
              weight: p.weight,
            }))}
            radius={20}
            opacity={0.8}
            gradient={{
              colors: ['#22c55e', '#eab308', '#f97316', '#dc2626'],
              startPoints: [0.1, 0.4, 0.7, 1.0],
              colorMapSize: 256,
            }}
          />
        )}
      </MapView>

      {/* Mode toggle */}
      <View style={styles.modeBar}>
        {(['pins', 'heat'] as const).map(m => (
          <TouchableOpacity
            key={m}
            style={[styles.modeBtn, mode === m && styles.modeBtnActive]}
            onPress={() => setMode(m)}
          >
            <Text style={[styles.modeBtnText, mode === m && styles.modeBtnTextActive]}>
              {m === 'pins' ? '📍 Pins' : '🔥 Heatmap'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Selected issue card */}
      {selected && (
        <View style={styles.card}>
          <TouchableOpacity style={styles.cardClose} onPress={() => setSelected(null)}>
            <Text style={styles.cardCloseText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.cardType}>{selected.issueType}</Text>
          <View style={[styles.badge, { backgroundColor: SEVERITY_COLORS[selected.severity] + '30' }]}>
            <Text style={[styles.badgeText, { color: SEVERITY_COLORS[selected.severity] }]}>
              {selected.severity}
            </Text>
          </View>
          <Text style={styles.cardStatus}>Status: {selected.status}</Text>
          {selected.address && <Text style={styles.cardAddress}>{selected.address}</Text>}
          {selected.description && (
            <Text style={styles.cardDesc} numberOfLines={2}>{selected.description}</Text>
          )}
        </View>
      )}

      {/* Issue count */}
      <View style={styles.countBadge}>
        <Text style={styles.countText}>{issues.length} issues</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  map: { flex: 1 },
  loader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#0f172a', zIndex: 10,
  },
  modeBar: {
    position: 'absolute', top: 56, alignSelf: 'center',
    flexDirection: 'row', gap: 8,
    backgroundColor: '#1e293b', borderRadius: 20, padding: 4,
    borderWidth: 1, borderColor: '#334155',
  },
  modeBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16 },
  modeBtnActive: { backgroundColor: '#10b981' },
  modeBtnText: { color: '#94a3b8', fontSize: 13, fontWeight: '600' },
  modeBtnTextActive: { color: '#fff' },
  card: {
    position: 'absolute', bottom: 24, left: 16, right: 16,
    backgroundColor: '#1e293b', borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: '#334155',
  },
  cardClose: { position: 'absolute', top: 12, right: 12, padding: 4 },
  cardCloseText: { color: '#64748b', fontSize: 16 },
  cardType: { fontSize: 17, fontWeight: '800', color: '#f1f5f9', marginBottom: 6 },
  badge: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 8 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  cardStatus: { fontSize: 13, color: '#94a3b8', marginBottom: 4 },
  cardAddress: { fontSize: 12, color: '#64748b', marginBottom: 4 },
  cardDesc: { fontSize: 12, color: '#64748b' },
  countBadge: {
    position: 'absolute', top: 12, right: 16,
    backgroundColor: '#0f172a90', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5,
  },
  countText: { color: '#94a3b8', fontSize: 12 },
});
