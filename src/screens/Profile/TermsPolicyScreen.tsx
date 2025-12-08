import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl, ScrollView, Platform, SafeAreaView } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import policyApi, { PolicyItem } from '../../api/policyApi';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ms, scale, verticalScale } from '../../utils/scale';
import { stripHtmlTags } from '../../utils/htmlUtils';

const TermsPolicyScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const [policies, setPolicies] = useState<PolicyItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await policyApi.getAll();
      setPolicies(res.data.data || []);
    } catch (e: any) {
      setError('Không thể tải điều khoản & chính sách. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchData();
    } finally {
      setRefreshing(false);
    }
  }, []);

  const renderItem = ({ item }: { item: PolicyItem }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.policy_type}</Text>
        </View>
        <Text style={styles.title}>{item.title}</Text>
      </View>
      <Text style={styles.content}>{stripHtmlTags(item.content || '')}</Text>
      <View style={styles.metaRow}>
        <Text style={styles.metaLabel}>Áp dụng:</Text>
        <Text style={styles.metaValue}>{item.applicable_for}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={[
        styles.header,
        { paddingTop: Platform.OS === 'ios' ? 12 : verticalScale(16) }
      ]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Điều khoản & Chính sách</Text>
        <View style={styles.headerSpacer} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0066cc" />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchData}>
            <Text style={styles.retryText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={policies}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 24 }
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

export default TermsPolicyScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Platform.OS === 'ios' ? 16 : scale(12),
    paddingBottom: Platform.OS === 'ios' ? 12 : verticalScale(16),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  backButton: {
    padding: Platform.OS === 'ios' ? 4 : scale(8),
  },
  headerTitle: {
    fontSize: Platform.OS === 'ios' ? 18 : ms(18),
    fontWeight: '600',
    color: '#000',
  },
  headerSpacer: {
    width: Platform.OS === 'ios' ? 32 : scale(32),
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Platform.OS === 'ios' ? 24 : scale(24),
  },
  errorText: {
    fontSize: Platform.OS === 'ios' ? 16 : ms(16),
    color: '#c00',
    textAlign: 'center',
    marginBottom: Platform.OS === 'ios' ? 16 : scale(12),
  },
  retryButton: {
    backgroundColor: '#0066cc',
    paddingHorizontal: Platform.OS === 'ios' ? 20 : scale(16),
    paddingVertical: Platform.OS === 'ios' ? 12 : verticalScale(10),
    borderRadius: Platform.OS === 'ios' ? 12 : scale(8),
  },
  retryText: {
    color: '#fff',
    fontSize: Platform.OS === 'ios' ? 16 : ms(16),
    fontWeight: '600',
  },
  listContent: {
    padding: Platform.OS === 'ios' ? 16 : scale(16),
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: Platform.OS === 'ios' ? 12 : scale(12),
    padding: Platform.OS === 'ios' ? 16 : scale(16),
    marginBottom: Platform.OS === 'ios' ? 12 : scale(12),
    borderWidth: 1,
    borderColor: '#E5E5E7',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: Platform.OS === 'ios' ? 1 : 2,
    },
    shadowOpacity: Platform.OS === 'ios' ? 0.05 : 0.1,
    shadowRadius: Platform.OS === 'ios' ? 4 : 6,
    elevation: Platform.OS === 'android' ? 2 : 0,
  },
  cardHeader: {
    marginBottom: Platform.OS === 'ios' ? 8 : scale(8),
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E6F0FF',
    paddingHorizontal: Platform.OS === 'ios' ? 10 : scale(10),
    paddingVertical: Platform.OS === 'ios' ? 4 : verticalScale(4),
    borderRadius: Platform.OS === 'ios' ? 12 : 999,
    marginBottom: Platform.OS === 'ios' ? 6 : scale(6),
  },
  badgeText: {
    color: '#0066cc',
    fontSize: Platform.OS === 'ios' ? 12 : ms(12),
    fontWeight: '600',
  },
  title: {
    fontSize: Platform.OS === 'ios' ? 16 : ms(16),
    fontWeight: '700',
    color: '#000',
    marginTop: Platform.OS === 'ios' ? 4 : scale(4),
  },
  content: {
    fontSize: Platform.OS === 'ios' ? 14 : ms(14),
    color: '#333',
    marginTop: Platform.OS === 'ios' ? 8 : scale(4),
    lineHeight: Platform.OS === 'ios' ? 20 : 20,
  },
  metaRow: {
    flexDirection: 'row',
    marginTop: Platform.OS === 'ios' ? 12 : scale(10),
    paddingTop: Platform.OS === 'ios' ? 12 : scale(10),
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  metaLabel: {
    fontSize: Platform.OS === 'ios' ? 12 : ms(12),
    color: '#666',
    marginRight: Platform.OS === 'ios' ? 6 : scale(6),
  },
  metaValue: {
    fontSize: Platform.OS === 'ios' ? 12 : ms(12),
    color: '#000',
    fontWeight: '500',
  },
}); 