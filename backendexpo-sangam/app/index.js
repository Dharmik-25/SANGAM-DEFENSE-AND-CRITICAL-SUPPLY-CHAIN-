import { syncToBackend } from "../utils/sync";
import { Alert } from "react-native";
import {
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  View,
} from "react-native";
import { router } from "expo-router";

export default function Home() {
  const handleSync = async () => {
    const res = await syncToBackend();

    if (res?.success) {
      Alert.alert(
        "✅ Sync Complete",
        `Assets synced: ${res.assetsSynced ?? 0}\nEvents synced: ${res.eventsSynced ?? 0}`
      );
    } else {
      Alert.alert("⚠️ Sync Failed", res?.error || "Backend not reachable");
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.appName}>SANGAM</Text>
        <Text style={styles.appTagline}>
          Field Operations • Offline Integrity System
        </Text>
      </View>

      {/* PRIMARY ACTIONS */}
      <View style={styles.primaryActions}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.push("/create-asset")}
        >
          <Text style={styles.primaryButtonText}>📦 CREATE ASSET</Text>
          <Text style={styles.primaryHint}>Register & generate secure ID</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.push("/scan-qr")}
        >
          <Text style={styles.primaryButtonText}>📸 SCAN QR</Text>
          <Text style={styles.primaryHint}>Identify asset in field</Text>
        </TouchableOpacity>
      </View>

      {/* SECONDARY ACTIONS */}
      <View style={styles.secondarySection}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push("/all-assets")}
        >
          <Text style={styles.secondaryText}>📊 View All Assets</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleSync}
        >
          <Text style={styles.secondaryText}>🔄 Sync to Backend</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push("/mesh-sync")}
        >
          <Text style={styles.secondaryText}>🛰 Offline Sync Status</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>  
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0b0b0b",
  },

  scrollContent: {
    paddingBottom: 24,
  },

  header: {
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 24,
    borderBottomWidth: 2,
    borderBottomColor: "#00ff88",
  },

  appName: {
    fontSize: 40,
    fontWeight: "900",
    color: "#00ff88",
    letterSpacing: 2,
  },

  appTagline: {
    marginTop: 6,
    fontSize: 13,
    color: "#8a8a8a",
  },

  primaryActions: {
    padding: 20,
    gap: 16,
  },

  primaryButton: {
    backgroundColor: "#00ff88",
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 14,
  },

  primaryButtonText: {
    color: "#0b0b0b",
    fontSize: 18,
    fontWeight: "800",
  },

  primaryHint: {
    marginTop: 4,
    fontSize: 12,
    color: "#145c3f",
  },

  secondarySection: {
    paddingHorizontal: 20,
    marginTop: 10,
    gap: 12,
  },

  secondaryButton: {
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#2f2f2f",
    backgroundColor: "#141414",
    alignItems: "center",
  },

  secondaryText: {
    color: "#cfcfcf",
    fontSize: 15,
    fontWeight: "600",
  },

  statusCard: {
    marginTop: 20,
    marginHorizontal: 20,
    padding: 18,
    borderRadius: 14,
    backgroundColor: "#121212",
    borderWidth: 1,
    borderColor: "#262626",
  },

  statusTitle: {
    color: "#8a8a8a",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 10,
  },

  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  statusLabel: {
    color: "#9a9a9a",
    fontSize: 13,
  },

  statusValue: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },

  statusValueGreen: {
    color: "#00ff88",
    fontSize: 13,
    fontWeight: "800",
  },

  statusValueOffline: {
    color: "#ffaa00",
    fontSize: 13,
    fontWeight: "800",
  },
});


