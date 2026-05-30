import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get("window");

const metrics = [
  { label: "Active Cases", value: "12", color: "#4f6aff", icon: "⚖️" },
  { label: "Evidence", value: "247", color: "#8b5cf6", icon: "🔍" },
  { label: "Hearings", value: "3", color: "#f59e0b", icon: "📅" },
  { label: "AI Insights", value: "28", color: "#10b981", icon: "🧠" },
];

const recentActivity = [
  {
    id: "1",
    type: "hearing",
    title: "CRM-2024-0247 — Hearing Tomorrow",
    subtitle: "Bombay HC · 10:30 AM",
    priority: "critical",
    time: "2h ago",
  },
  {
    id: "2",
    type: "evidence",
    title: "Evidence AI Analysis Complete",
    subtitle: "Video evidence EV-089 analyzed",
    priority: "high",
    time: "4h ago",
  },
  {
    id: "3",
    type: "insight",
    title: "AI Precedent Found",
    subtitle: "3 matching judgments for CIV-2024-0189",
    priority: "medium",
    time: "6h ago",
  },
];

export function DashboardScreen() {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 1000));
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4f6aff" />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning</Text>
            <Text style={styles.userName}>Raj Kumar</Text>
            <Text style={styles.userRole}>Senior Attorney</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>RK</Text>
          </View>
        </View>

        {/* Alert Banner */}
        <View style={styles.alertBanner}>
          <Text style={styles.alertIcon}>⚠️</Text>
          <View style={styles.alertContent}>
            <Text style={styles.alertTitle}>Hearing Tomorrow</Text>
            <Text style={styles.alertText}>CRM-2024-0247 · Bombay HC · 10:30 AM</Text>
          </View>
          <TouchableOpacity>
            <Text style={styles.alertAction}>View →</Text>
          </TouchableOpacity>
        </View>

        {/* Metrics Grid */}
        <View style={styles.metricsGrid}>
          {metrics.map((m) => (
            <TouchableOpacity key={m.label} style={[styles.metricCard, { borderLeftColor: m.color }]}>
              <Text style={styles.metricIcon}>{m.icon}</Text>
              <Text style={[styles.metricValue, { color: m.color }]}>{m.value}</Text>
              <Text style={styles.metricLabel}>{m.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.actionsRow}>
          {[
            { icon: "📂", label: "New Case", screen: "NewCase" },
            { icon: "📸", label: "Upload Evidence", screen: "EvidenceUpload" },
            { icon: "🧠", label: "AI Copilot", screen: "Copilot" },
            { icon: "🔎", label: "Legal Research", screen: "Research" },
            { icon: "📋", label: "Compliance", screen: "Compliance" },
          ].map((a) => (
            <TouchableOpacity
              key={a.label}
              style={styles.actionChip}
              onPress={() => (navigation as any).navigate(a.screen)}
            >
              <Text style={styles.actionIcon}>{a.icon}</Text>
              <Text style={styles.actionLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Recent Activity */}
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityList}>
          {recentActivity.map((a) => (
            <TouchableOpacity key={a.id} style={styles.activityCard}>
              <View
                style={[
                  styles.activityDot,
                  {
                    backgroundColor:
                      a.priority === "critical"
                        ? "#ef4444"
                        : a.priority === "high"
                        ? "#f59e0b"
                        : "#10b981",
                  },
                ]}
              />
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>{a.title}</Text>
                <Text style={styles.activitySubtitle}>{a.subtitle}</Text>
              </View>
              <Text style={styles.activityTime}>{a.time}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#080d1a" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  greeting: { fontSize: 13, color: "#6b7280", marginBottom: 2 },
  userName: { fontSize: 20, fontWeight: "700", color: "#f9fafb" },
  userRole: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#4f6aff",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { fontSize: 14, fontWeight: "700", color: "#fff" },
  alertBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(239,68,68,0.1)",
    borderColor: "rgba(239,68,68,0.2)",
    borderWidth: 1,
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 12,
  },
  alertIcon: { fontSize: 20, marginRight: 10 },
  alertContent: { flex: 1 },
  alertTitle: { fontSize: 13, fontWeight: "600", color: "#fca5a5" },
  alertText: { fontSize: 11, color: "#9ca3af", marginTop: 2 },
  alertAction: { fontSize: 12, color: "#ef4444", fontWeight: "600" },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 20,
  },
  metricCard: {
    width: (width - 48) / 2,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderLeftWidth: 3,
    padding: 14,
  },
  metricIcon: { fontSize: 18, marginBottom: 6 },
  metricValue: { fontSize: 24, fontWeight: "700", marginBottom: 2 },
  metricLabel: { fontSize: 11, color: "#6b7280" },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#f9fafb",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  actionsRow: { paddingLeft: 20, marginBottom: 24 },
  actionChip: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    padding: 12,
    marginRight: 10,
    width: 80,
  },
  actionIcon: { fontSize: 22, marginBottom: 6 },
  actionLabel: { fontSize: 10, color: "#9ca3af", textAlign: "center" },
  activityList: { paddingHorizontal: 20, gap: 8 },
  activityCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "rgba(255,255,255,0.03)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    padding: 12,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
    marginRight: 10,
    flexShrink: 0,
  },
  activityContent: { flex: 1 },
  activityTitle: { fontSize: 13, fontWeight: "500", color: "#f9fafb", marginBottom: 2 },
  activitySubtitle: { fontSize: 11, color: "#6b7280" },
  activityTime: { fontSize: 10, color: "#4b5563", marginLeft: 8, marginTop: 2 },
});
