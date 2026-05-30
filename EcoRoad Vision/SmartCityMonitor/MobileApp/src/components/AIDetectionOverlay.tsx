import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import type { Detection } from '../types';

const severityColor: Record<string, string> = {
  critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e',
};

interface Props { detections: Detection[]; }

export function AIDetectionOverlay({ detections }: Props) {
  if (detections.length === 0) return null;

  const latest = detections[0];
  const color = severityColor[latest.severity?.toLowerCase() ?? 'low'] ?? '#10b981';

  return (
    <View style={styles.overlay} pointerEvents="none">
      {/* Corner brackets */}
      <View style={[styles.corner, styles.topLeft, { borderColor: color }]} />
      <View style={[styles.corner, styles.topRight, { borderColor: color }]} />
      <View style={[styles.corner, styles.bottomLeft, { borderColor: color }]} />
      <View style={[styles.corner, styles.bottomRight, { borderColor: color }]} />

      {/* Detection label */}
      <View style={[styles.detectionLabel, { backgroundColor: `${color}dd` }]}>
        <Text style={styles.detectionType}>{latest.type?.replace(/_/g, ' ').toUpperCase()}</Text>
        <Text style={styles.detectionConf}>{(latest.confidence * 100).toFixed(0)}% confidence</Text>
      </View>

      {/* Recent detections list */}
      <View style={styles.detectionsList}>
        {detections.slice(0, 4).map((d, i) => (
          <View key={d.id} style={[styles.detectionChip, { opacity: 1 - i * 0.2 }]}>
            <View style={[styles.chipDot, { backgroundColor: severityColor[d.severity?.toLowerCase() ?? 'low'] }]} />
            <Text style={styles.chipText}>{d.type} · {(d.confidence * 100).toFixed(0)}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const CORNER_SIZE = 24;

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end' },
  corner: {
    position: 'absolute', width: CORNER_SIZE, height: CORNER_SIZE,
    borderWidth: 3, borderColor: '#10b981',
  },
  topLeft: { top: '25%', left: '15%', borderRightWidth: 0, borderBottomWidth: 0 },
  topRight: { top: '25%', right: '15%', borderLeftWidth: 0, borderBottomWidth: 0 },
  bottomLeft: { bottom: '35%', left: '15%', borderRightWidth: 0, borderTopWidth: 0 },
  bottomRight: { bottom: '35%', right: '15%', borderLeftWidth: 0, borderTopWidth: 0 },
  detectionLabel: {
    position: 'absolute', top: '22%', alignSelf: 'center',
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4,
  },
  detectionType: { color: '#fff', fontWeight: '800', fontSize: 13, textAlign: 'center' },
  detectionConf: { color: 'rgba(255,255,255,0.8)', fontSize: 11, textAlign: 'center' },
  detectionsList: {
    position: 'absolute', top: 100, right: 12, gap: 4,
  },
  detectionChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: '#00000080', borderRadius: 12,
    paddingHorizontal: 8, paddingVertical: 4,
  },
  chipDot: { width: 6, height: 6, borderRadius: 3 },
  chipText: { color: '#fff', fontSize: 11 },
});
