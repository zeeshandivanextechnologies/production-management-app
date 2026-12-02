import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import {
  ActivityIndicator,
  Button,
  Card,
  Surface,
  Text,
} from "react-native-paper";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { COLORS } from "../../constants/appTheme";
import { adminApi } from "../../services/api";

export default function AdminDashboardScreen({ navigation }) {
  const [data, setData] = useState(null);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const [dashRes, meRes] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getMe().catch(() => null),
      ]);
      setData(dashRes);
      if (meRes?.user) setMe(meRes.user);
    } catch (e) {
      console.warn("Dashboard error:", e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <ActivityIndicator
        animating
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );
  }

  const kpiCards = [
    {
      label: "Today's Production",
      value: String(data?.todayProduction ?? 0),
      icon: "factory",
      color: COLORS.primary,
    },
    {
      label: "Active Workers",
      value: String(data?.activeWorkers ?? 0),
      icon: "account-group-outline",
      color: COLORS.secondary,
    },
    {
      label: "Pending Approvals",
      value: String(data?.pendingApprovals ?? 0),
      icon: "check-decagram-outline",
      color: COLORS.warning,
    },
    {
      label: "Pending Payment",
      value: `₹${data?.pendingPayment ?? 0}`,
      icon: "cash-clock",
      color: COLORS.error,
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadDashboard();
          }}
        />
      }
    >
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryLight]}
        style={styles.banner}
      >
        <View style={styles.bannerRow}>
          <View>
            <TouchableOpacity
              onPress={() => navigation.getParent()?.navigate("FactorySelect")}
              style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
            >
              <Text style={styles.factoryTag}>
                {data?.branchName || "Select Branch"}
              </Text>
              <MaterialCommunityIcons name="chevron-down" size={16} color="#93C5FD" />
            </TouchableOpacity>
            <Text variant="headlineSmall" style={styles.bossTitle}>
              {me ? `${me.first_name} ${me.last_name}` : "Dashboard"}
            </Text>
          </View>
          <Button
            mode="contained-tonal"
            icon="bell-outline"
            compact
            onPress={() =>
              navigation.getParent()?.navigate("NotificationsCenter")
            }
          >
            Alerts
          </Button>
        </View>
      </LinearGradient>

      <View style={styles.kpiGrid}>
        {kpiCards.map((item) => (
          <Surface key={item.label} style={styles.kpiCard} elevation={1}>
            <MaterialCommunityIcons
              name={item.icon}
              size={24}
              color={item.color}
            />
            <Text variant="titleLarge" style={styles.kpiVal}>
              {item.value}
            </Text>
            <Text style={styles.kpiLabel}>{item.label}</Text>
          </Surface>
        ))}
      </View>

      <Text variant="titleMedium" style={styles.sectionTitle}>
        Quick Actions
      </Text>
      <View style={styles.actionsRow}>
        <Button
          mode="contained"
          style={styles.actionBtn}
          onPress={() => navigation.navigate("Approvals")}
        >
          Approvals ({data?.pendingApprovals ?? 0})
        </Button>
        <Button
          mode="outlined"
          icon="account-plus-outline"
          style={styles.actionBtn}
          onPress={() => navigation.getParent()?.navigate("MunshiManagement")}
        >
          Register User
        </Button>
      </View>
      <View style={[styles.actionsRow, { marginTop: 8 }]}>
        <Button
          mode="outlined"
          icon="source-branch-plus"
          style={styles.actionBtn}
          onPress={() => navigation.getParent()?.navigate("CreateBranch")}
        >
          Create Branch
        </Button>
        <Button
          mode="outlined"
          icon="cash-multiple"
          style={styles.actionBtn}
          onPress={() => navigation.navigate("Payroll")}
        >
          Payroll
        </Button>
      </View>

      <Text variant="titleMedium" style={styles.sectionTitle}>
        Munshi-wise Today's Summary
      </Text>
      {data?.munshiSummary?.length ? (
        data.munshiSummary.map((m, idx) => (
          <Card key={idx} style={styles.munshiCard} mode="elevated">
            <Card.Content style={styles.munshiRow}>
              <View>
                <Text variant="titleSmall" style={styles.munshiName}>
                  {m.first_name} {m.last_name}
                </Text>
                <Text style={styles.munshiMeta}>{m.entries} entries today</Text>
              </View>
              <Text style={styles.munshiQty}>{m.qty} units</Text>
            </Card.Content>
          </Card>
        ))
      ) : (
        <Surface style={styles.emptyCard} elevation={1}>
          <Text style={styles.munshiMeta}>
            No production entries recorded today yet.
          </Text>
        </Surface>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: 24 },
  banner: {
    paddingTop: 52,
    paddingBottom: 24,
    paddingHorizontal: 18,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
  },
  bannerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  factoryTag: { color: "#93C5FD", fontSize: 12, fontWeight: "600" },
  bossTitle: { color: "#FFFFFF", fontWeight: "700", marginTop: 2 },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    padding: 16,
    gap: 12,
  },
  kpiCard: {
    width: "48%",
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
  },
  kpiVal: { fontWeight: "700", color: COLORS.text, marginTop: 8 },
  kpiLabel: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  sectionTitle: {
    fontWeight: "700",
    color: COLORS.text,
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 10,
  },
  actionsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 10,
  },
  actionBtn: { flex: 1, borderRadius: 10 },
  munshiCard: {
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
  },
  emptyCard: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: "center",
  },
  munshiRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  munshiName: { fontWeight: "700", color: COLORS.text },
  munshiMeta: { color: COLORS.textSecondary, fontSize: 12 },
  munshiQty: { fontWeight: "700", color: COLORS.primary },
});
