import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, Card, Surface, Text, Button, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../constants/appTheme';
import { userApi } from '../../services/api';

export default function HomeDashboardScreen({ navigation }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [userName, setUserName] = useState('Worker');
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [branchName, setBranchName] = useState(null);
  const [statsData, setStatsData] = useState({
    todayUnits: '0',
    todayEntries: '0',
    totalEntries: '0',
    totalEarnings: '₹0',
  });
  const [recentEntries, setRecentEntries] = useState([]);

  useFocusEffect(
    useCallback(() => {
      userApi
        .getHomeDashboard()
        .then((res) => {
          if (res?.userName) setUserName(res.userName);
          if (res?.avatarUrl !== undefined) setAvatarUrl(res.avatarUrl);
          if (res?.branchName !== undefined) setBranchName(res.branchName);
          if (res?.stats) setStatsData(res.stats);
          if (res?.recentEntries) setRecentEntries(res.recentEntries);
        })
        .catch(() => {});
    }, [])
  );

  const statsCards = [
    { label: t('home.todayUnits'), value: statsData.todayUnits, icon: 'clipboard-check-outline', color: COLORS.primary },
    { label: t('home.todayEntries'), value: statsData.todayEntries, icon: 'calendar-today', color: COLORS.secondary },
    { label: t('home.totalEntries'), value: statsData.totalEntries, icon: 'check-decagram-outline', color: '#D97706' },
    { label: t('home.totalEarnings'), value: statsData.totalEarnings, icon: 'currency-inr', color: COLORS.success },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.headerBanner, { backgroundColor: COLORS.primary }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>{t('home.welcome')}</Text>
            <Text variant="headlineSmall" style={styles.userName}>
              {userName}
            </Text>
            {branchName ? (
              <Text style={{ color: '#E0E7FF', fontSize: 12, marginTop: 2 }}>
                Branch: {branchName}
              </Text>
            ) : null}
          </View>
          {avatarUrl ? (
            <Avatar.Image size={46} source={{ uri: avatarUrl }} />
          ) : (
            <Avatar.Icon size={46} icon="account" style={styles.avatar} />
          )}
        </View>
      </View>

      <View style={styles.statsGrid}>
        {statsCards.map((item) => (
          <Surface key={item.label} style={[styles.statCard, { backgroundColor: theme.colors.surface }]} elevation={1}>
            <View style={[styles.iconBox, { backgroundColor: `${item.color}15` }]}>
              <MaterialCommunityIcons name={item.icon} size={24} color={item.color} />
            </View>
            <Text variant="titleLarge" style={[styles.statValue, { color: theme.colors.onSurface }]}>
              {item.value}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>{item.label}</Text>
          </Surface>
        ))}
      </View>

    

      <View style={styles.sectionHeader}>
        <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
          Recent Production Entries
        </Text>
      </View>

      {recentEntries.map((entry) => (
        <Card key={entry.id} style={[styles.entryCard, { backgroundColor: theme.colors.surface }]} mode="elevated">
          <Card.Content style={styles.entryRow}>
            <View style={styles.entryLeft}>
              <Text variant="titleSmall" style={[styles.entryWorker, { color: theme.colors.onSurface }]}>
                {entry.worker}
              </Text>
              <Text style={[styles.entrySub, { color: theme.colors.onSurfaceVariant }]}>
                {entry.batch} • {entry.time}
              </Text>
            </View>
            <View style={styles.qtyBadge}>
              <Text style={styles.qtyText}>{entry.qty}</Text>
            </View>
          </Card.Content>
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: 24,
  },
  headerBanner: {
    paddingTop: 52,
    paddingBottom: 28,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    color: '#DBEAFE',
    fontSize: 14,
  },
  userName: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  avatar: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 18,
    gap: 12,
  },
  statCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontWeight: '700',
    color: COLORS.text,
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    marginTop: 22,
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: '700',
    color: COLORS.text,
  },
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 10,
  },
  entryCard: {
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
  },
  entryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryLeft: {
    gap: 2,
  },
  entryWorker: {
    fontWeight: '600',
    color: COLORS.text,
  },
  entrySub: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  qtyBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  qtyText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 12,
  },
});
