import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Vibration, Platform, Alert, ScrollView,
} from 'react-native';
import {
  Camera, useCameraDevice, useFrameProcessor,
  VisionCameraProxy, Frame,
} from 'react-native-vision-camera';
import Geolocation from '@react-native-community/geolocation';
import NetInfo from '@react-native-community/netinfo';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addScan, syncPending } from '../store/scanSlice';
import { AIDetectionOverlay } from '../components/AIDetectionOverlay';
import { ScanStatusBar } from '../components/ScanStatusBar';
import { apiService } from '../services/apiService';
import { offlineQueue } from '../services/offlineQueue';
import type { Detection, GpsCoords } from '../types';

const FRAME_SKIP = 15;       // process every Nth frame
const MIN_CONFIDENCE = 0.45;

export default function ScanningScreen() {
  const device = useCameraDevice('back');
  const dispatch = useAppDispatch();
  const { isScanning, pendingCount } = useAppSelector(s => s.scan);

  const [scanning, setScanning] = useState(false);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [gps, setGps] = useState<GpsCoords | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [stats, setStats] = useState({ today: 0, session: 0, uploaded: 0 });
  const [lastAlert, setLastAlert] = useState<string | null>(null);

  const frameCounter = useRef(0);
  const gpsWatcher = useRef<number | null>(null);

  // ── GPS tracking ─────────────────────────────────────────────────────────────
  useEffect(() => {
    gpsWatcher.current = Geolocation.watchPosition(
      pos => setGps({ lat: pos.coords.latitude, lon: pos.coords.longitude, accuracy: pos.coords.accuracy }),
      err => console.warn('GPS error:', err),
      { enableHighAccuracy: true, distanceFilter: 5, interval: 3000 }
    );
    return () => { if (gpsWatcher.current !== null) Geolocation.clearWatch(gpsWatcher.current); };
  }, []);

  // ── Network monitoring ────────────────────────────────────────────────────────
  useEffect(() => {
    const unsub = NetInfo.addEventListener(state => {
      const online = state.isConnected === true && state.isInternetReachable !== false;
      setIsOnline(online);
      if (online && pendingCount > 0) dispatch(syncPending());
    });
    return () => unsub();
  }, [pendingCount, dispatch]);

  // ── Frame processor (runs on JS thread, calls AI service) ────────────────────
  const handleFrame = useCallback(async (imagePath: string) => {
    if (!gps) return;
    try {
      const result = await apiService.detectImage(imagePath, gps.lat, gps.lon);

      if (result.has_detection && result.confidence >= MIN_CONFIDENCE) {
        const det: Detection = {
          id: `det-${Date.now()}`,
          type: result.detected_class,
          severity: result.severity,
          confidence: result.confidence,
          lat: gps.lat,
          lon: gps.lon,
          imageUri: imagePath,
          timestamp: new Date().toISOString(),
          synced: false,
        };

        setDetections(prev => [det, ...prev.slice(0, 4)]);
        setStats(s => ({ ...s, session: s.session + 1 }));

        if (['Critical', 'High'].includes(result.severity)) {
          Vibration.vibrate([100, 100, 100]);
          setLastAlert(`${result.severity}: ${result.detected_class} detected!`);
          setTimeout(() => setLastAlert(null), 4000);
        }

        if (isOnline) {
          try {
            await apiService.submitDetection(det);
            setStats(s => ({ ...s, uploaded: s.uploaded + 1 }));
            det.synced = true;
          } catch {
            await offlineQueue.enqueue(det);
            dispatch(addScan(det));
          }
        } else {
          await offlineQueue.enqueue(det);
          dispatch(addScan(det));
        }
      }
    } catch (err) {
      console.warn('Detection error:', err);
    }
  }, [gps, isOnline, dispatch]);

  // Take a snapshot from camera every N frames
  const cameraRef = useRef<Camera>(null);

  const processFrame = useCallback(async () => {
    frameCounter.current++;
    if (frameCounter.current % FRAME_SKIP !== 0) return;
    if (!scanning || !cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takeSnapshot({ quality: 80 });
      await handleFrame(photo.path);
    } catch { /* camera not ready */ }
  }, [scanning, handleFrame]);

  useEffect(() => {
    if (!scanning) return;
    const interval = setInterval(processFrame, 1000); // 1 fps when scanning
    return () => clearInterval(interval);
  }, [scanning, processFrame]);

  if (!device) {
    return (
      <View style={styles.noCamera}>
        <Text style={styles.noCameraText}>📷 Camera not available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Camera preview */}
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        photo={true}
      />

      {/* Detection overlay */}
      <AIDetectionOverlay detections={detections} />

      {/* Top status bar */}
      <ScanStatusBar gps={gps} isOnline={isOnline} stats={stats} pendingCount={pendingCount} />

      {/* Alert banner */}
      {lastAlert && (
        <View style={styles.alertBanner}>
          <Text style={styles.alertText}>⚠️ {lastAlert}</Text>
        </View>
      )}

      {/* Scanning indicator */}
      {scanning && (
        <View style={styles.scanningBadge}>
          <View style={styles.scanDot} />
          <Text style={styles.scanningText}>AI Scanning Active</Text>
        </View>
      )}

      {/* Bottom controls */}
      <View style={styles.bottomBar}>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.session}</Text>
            <Text style={styles.statLabel}>Session</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.uploaded}</Text>
            <Text style={styles.statLabel}>Uploaded</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: isOnline ? '#22c55e' : '#ef4444' }]}>
              {isOnline ? '●' : '○'}
            </Text>
            <Text style={styles.statLabel}>{isOnline ? 'Online' : 'Offline'}</Text>
          </View>
          {pendingCount > 0 && (
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: '#f59e0b' }]}>{pendingCount}</Text>
              <Text style={styles.statLabel}>Queued</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[styles.scanButton, scanning && styles.scanButtonActive]}
          onPress={() => setScanning(s => !s)}
          activeOpacity={0.8}
        >
          <Text style={styles.scanButtonText}>
            {scanning ? '⏹ Stop Scan' : '▶ Start Scan'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  noCamera: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' },
  noCameraText: { color: '#94a3b8', fontSize: 16 },
  alertBanner: {
    position: 'absolute', top: 100, left: 16, right: 16,
    backgroundColor: '#ef4444dd', borderRadius: 12, padding: 12, alignItems: 'center',
  },
  alertText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  scanningBadge: {
    position: 'absolute', top: 56, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#00000080', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 5,
  },
  scanDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ef4444' },
  scanningText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#00000090', padding: 20, paddingBottom: Platform.OS === 'ios' ? 36 : 20,
  },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16 },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '700', color: '#fff', fontVariant: ['tabular-nums'] },
  statLabel: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  scanButton: {
    backgroundColor: '#10b981', borderRadius: 16, paddingVertical: 16,
    alignItems: 'center',
  },
  scanButtonActive: { backgroundColor: '#ef4444' },
  scanButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
