import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, RefreshControl,
} from 'react-native';
import { apiService } from '../services/apiService';

const STATUS_COLOR: Record<string, string> = {
  Pending:    '#f59e0b',
  Assigned:   '#6366f1',
  InProgress: '#3b82f6',
  Resolved:   '#22c55e',
  Closed:     '#94a3b8',
};

const SEV_COLOR: Record<string, string> = {
  Critical: '#dc2626',
  High:     '#f97316',
  Medium:   '#eab308',
  Low:      '#22c55e',
};

export default function HistoryScreen() {
  const [items, setItems]       = useState<any[]>([]);
  const [page, setPage]         = useState(1);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefresh] = useState(false);
  const [loadingMore, setMore]   = useState(false);

  useEffect(() => { load(1, true); }, []);

  async function load(p: number, reset = false) {
    if (p === 1) reset ? setRefresh(true) : setLoading(true);
    else setMore(true);

    try {
      const res = await apiService.getMyHistory({ page: p, pageSize: 20 });
      const newItems = res.items ?? [];
      setItems(prev => reset || p === 1 ? newItems : [...prev, ...newItems]);
      setTotal(res.totalCount ?? 0);
      setPage(p);
    } catch {
      // keep current items
    } finally {
      setLoading(false);
      setRefresh(false);
      setMore(false);
    }
  }

  function renderItem({ item }: { item: any }) {
    const statusColor = STATUS_COLOR[item.status] ?? '#94a3b8';
    const sevColor    = SEV_COLOR[item.severity]  ?? '#94a3b8';
    const date = new Date(item.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    });

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <Text style={styles.issueType}>
            {item.issueType.replace(/([A-Z])/g, ' $1').trim()}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.cardMeta}>
          <View style={[styles.sevDot, { backgroundColor: sevColor }]} />
          <Text style={styles.metaText}>{item.severity}</Text>
          <Text style={styles.metaDot}>·</Text>
          <Text style={styles.metaText}>{date}</Text>
          {item.isAIDetected && (
            <>
              <Text style={styles.metaDot}>·</Text>
              <Text style={[styles.metaText, { color: '#6366f1' }]}>AI scan</Text>
            </>
          )}
        </View>

        {item.address && (
          <Text style={styles.address} numberOfLines={1}>{item.address}</Text>
        )}

        {item.description && (
          <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
        )}

        {item.resolutionNote && (
          <View style={styles.resolution}>
            <Text style={styles.resolutionLabel}>Resolution:</Text>
            <Text style={styles.resolutionText}>{item.resolutionNote}</Text>
          </View>
        )}
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#10b981" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Scan History</Text>
        <Text style={styles.count}>{total} total reports</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(1, true)}
            tintColor="#10b981"
          />
        }
        onEndReached={() => {
          if (!loadingMore && items.length < total) load(page + 1);
        }}
        onEndReachedThreshold={0.3}
        ListFooterComponent={loadingMore ? <ActivityIndicator color="#10b981" style={{ margin: 16 }} /> : null}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>No scan history yet</Text>
            <Text style={styles.emptySub}>Start scanning to see your contributions here</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  title: { fontSize: 22, fontWeight: '800', color: '#f1f5f9' },
  count: { fontSize: 13, color: '#64748b', marginTop: 2 },
  list: { padding: 16, gap: 10 },
  card: {
    backgroundColor: '#1e293b', borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: '#334155',
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  issueType: { fontSize: 15, fontWeight: '700', color: '#f1f5f9', flex: 1, marginRight: 8 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 11, fontWeight: '700' },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  sevDot: { width: 6, height: 6, borderRadius: 3 },
  metaText: { color: '#64748b', fontSize: 12 },
  metaDot: { color: '#475569', fontSize: 12 },
  address: { fontSize: 12, color: '#475569', marginBottom: 4 },
  desc: { fontSize: 12, color: '#94a3b8' },
  resolution: { marginTop: 8, backgroundColor: '#22c55e10', borderRadius: 8, padding: 8 },
  resolutionLabel: { fontSize: 11, color: '#22c55e', fontWeight: '700', marginBottom: 2 },
  resolutionText: { fontSize: 12, color: '#94a3b8' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 18, fontWeight: '700', color: '#f1f5f9', marginBottom: 6 },
  emptySub: { fontSize: 13, color: '#64748b', textAlign: 'center' },
});
