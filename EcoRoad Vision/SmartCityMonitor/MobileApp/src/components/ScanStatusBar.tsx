import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { GpsCoords } from '../types';

interface Props {
  gps: GpsCoords | null;
  isOnline: boolean;
  stats: { today: number; session: number; uploaded: number };
  pendingCount: number;
}

export function ScanStatusBar({ gps, isOnline, stats, pendingCount }: Props) {
  return (
    <View style={styles.bar}>
      {/* GPS */}
      <View style={styles.item}>
        <View style={[styles.dot, { backgroundColor: gps ? '#22c55e' : '#ef4444' }]} />
        <Text style={styles.text}>
          {gps ? `${gps.lat.toFixed(4)}, ${gps.lon.toFixed(4)}` : 'No GPS'}
        </Text>
      </View>

      {/* Network */}
      <View style={styles.item}>
        <View style={[styles.dot, { backgroundColor: isOnline ? '#22c55e' : '#ef4444' }]} />
        <Text style={styles.text}>{isOnline ? 'Online' : 'Offline'}</Text>
      </View>

      {/* Pending */}
      {pendingCount > 0 && (
        <View style={styles.pendingBadge}>
          <Text style={styles.pendingText}>{pendingCount} queued</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#00000090', paddingHorizontal: 16, paddingVertical: 8,
    paddingTop: 44, // safe area
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { color: '#e2e8f0', fontSize: 11 },
  pendingBadge: {
    marginLeft: 'auto', backgroundColor: '#f59e0b30',
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2,
  },
  pendingText: { color: '#f59e0b', fontSize: 11, fontWeight: '600' },
});
