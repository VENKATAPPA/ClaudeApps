import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import Geolocation from '@react-native-community/geolocation';
import { apiService } from '../services/apiService';

const ISSUE_TYPES = [
  'Pothole', 'RoadCrack', 'Waterlogging', 'GarbageDump',
  'BrokenStreetlight', 'IllegalParking', 'TreeFallen',
  'DamagedSignage', 'SidewalkDamage', 'ManholeCoverMissing',
  'DrainageIssue', 'RoadObstruction',
];

const SEVERITY_OPTS = ['Low', 'Medium', 'High', 'Critical'] as const;

export default function ReportScreen() {
  const [issueType, setIssueType]     = useState('');
  const [severity, setSeverity]       = useState<string>('Medium');
  const [description, setDescription] = useState('');
  const [photoUri, setPhotoUri]       = useState<string | null>(null);
  const [lat, setLat]                 = useState<number | null>(null);
  const [lng, setLng]                 = useState<number | null>(null);
  const [gpsLoading, setGpsLoading]   = useState(false);
  const [submitting, setSubmitting]   = useState(false);
  const [submitted, setSubmitted]     = useState(false);

  async function getGPS() {
    setGpsLoading(true);
    Geolocation.getCurrentPosition(
      pos => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setGpsLoading(false);
      },
      () => {
        Alert.alert('GPS Error', 'Could not get location. Please enable GPS.');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  async function pickPhoto() {
    const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
    if (result.assets?.[0]?.uri) setPhotoUri(result.assets[0].uri);
  }

  async function submit() {
    if (!issueType) return Alert.alert('Select issue type');
    if (!lat || !lng) return Alert.alert('Location required', 'Tap "Get GPS Location" first.');

    setSubmitting(true);
    try {
      await apiService.submitManualReport({
        type: issueType,
        severity,
        latitude: lat,
        longitude: lng,
        description,
        photoUri: photoUri ?? undefined,
      });
      setSubmitted(true);
    } catch {
      Alert.alert('Error', 'Failed to submit report. It will be queued for later sync.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <View style={styles.successContainer}>
        <Text style={styles.successIcon}>✅</Text>
        <Text style={styles.successTitle}>Report Submitted!</Text>
        <Text style={styles.successSub}>Thank you for helping improve your city.</Text>
        <TouchableOpacity style={styles.successBtn} onPress={() => setSubmitted(false)}>
          <Text style={styles.successBtnText}>Submit Another</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.title}>Report an Issue</Text>
        <Text style={styles.subtitle}>Help the city fix problems faster</Text>
      </View>

      {/* Issue type */}
      <View style={styles.section}>
        <Text style={styles.label}>Issue Type *</Text>
        <View style={styles.typeGrid}>
          {ISSUE_TYPES.map(t => (
            <TouchableOpacity
              key={t}
              style={[styles.typeChip, issueType === t && styles.typeChipActive]}
              onPress={() => setIssueType(t)}
            >
              <Text style={[styles.typeChipText, issueType === t && styles.typeChipTextActive]}>
                {t.replace(/([A-Z])/g, ' $1').trim()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Severity */}
      <View style={styles.section}>
        <Text style={styles.label}>Severity *</Text>
        <View style={styles.sevRow}>
          {SEVERITY_OPTS.map(s => (
            <TouchableOpacity
              key={s}
              style={[styles.sevBtn, severity === s && styles.sevBtnActive]}
              onPress={() => setSeverity(s)}
            >
              <Text style={[styles.sevText, severity === s && styles.sevTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.textarea}
          placeholder="Describe the issue (optional)"
          placeholderTextColor="#475569"
          multiline
          numberOfLines={4}
          value={description}
          onChangeText={setDescription}
          textAlignVertical="top"
        />
      </View>

      {/* Location */}
      <View style={styles.section}>
        <Text style={styles.label}>Location *</Text>
        <TouchableOpacity style={styles.gpsBtn} onPress={getGPS} disabled={gpsLoading}>
          {gpsLoading
            ? <ActivityIndicator color="#10b981" />
            : <Text style={styles.gpsBtnText}>
                {lat ? `📍 ${lat.toFixed(5)}, ${lng!.toFixed(5)}` : '📡 Get GPS Location'}
              </Text>}
        </TouchableOpacity>
      </View>

      {/* Photo */}
      <View style={styles.section}>
        <Text style={styles.label}>Photo</Text>
        <TouchableOpacity style={styles.photoBtn} onPress={pickPhoto}>
          <Text style={styles.photoBtnText}>
            {photoUri ? '📷 Photo selected ✓' : '📷 Add Photo (optional)'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Submit */}
      <TouchableOpacity
        style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
        onPress={submit}
        disabled={submitting}
      >
        {submitting
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.submitBtnText}>Submit Report</Text>}
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16 },
  title: { fontSize: 22, fontWeight: '800', color: '#f1f5f9', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#64748b' },
  section: { paddingHorizontal: 20, marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '700', color: '#94a3b8', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: {
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
    backgroundColor: '#1e293b', borderWidth: 1, borderColor: '#334155',
  },
  typeChipActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  typeChipText: { color: '#64748b', fontSize: 12 },
  typeChipTextActive: { color: '#fff', fontWeight: '600' },
  sevRow: { flexDirection: 'row', gap: 10 },
  sevBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center',
    backgroundColor: '#1e293b', borderWidth: 1, borderColor: '#334155',
  },
  sevBtnActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  sevText: { color: '#64748b', fontSize: 13, fontWeight: '600' },
  sevTextActive: { color: '#fff' },
  textarea: {
    backgroundColor: '#1e293b', borderRadius: 12, borderWidth: 1, borderColor: '#334155',
    color: '#f1f5f9', padding: 14, fontSize: 14, minHeight: 90,
  },
  gpsBtn: {
    backgroundColor: '#1e293b', borderRadius: 12, borderWidth: 1,
    borderColor: '#10b981', padding: 14, alignItems: 'center',
  },
  gpsBtnText: { color: '#10b981', fontWeight: '600', fontSize: 14 },
  photoBtn: {
    backgroundColor: '#1e293b', borderRadius: 12, borderWidth: 1,
    borderColor: '#334155', padding: 14, alignItems: 'center',
  },
  photoBtnText: { color: '#94a3b8', fontSize: 14 },
  submitBtn: {
    marginHorizontal: 20, backgroundColor: '#10b981', borderRadius: 16,
    padding: 18, alignItems: 'center',
  },
  submitBtnDisabled: { opacity: 0.5 },
  submitBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  successContainer: { flex: 1, backgroundColor: '#0f172a', alignItems: 'center', justifyContent: 'center', padding: 32 },
  successIcon: { fontSize: 64, marginBottom: 16 },
  successTitle: { fontSize: 24, fontWeight: '800', color: '#f1f5f9', marginBottom: 8 },
  successSub: { fontSize: 15, color: '#64748b', textAlign: 'center', marginBottom: 32 },
  successBtn: { backgroundColor: '#10b981', borderRadius: 16, paddingHorizontal: 32, paddingVertical: 14 },
  successBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
