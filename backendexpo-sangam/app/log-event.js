import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { createEventHash, signEvent } from "../utils/crypto";
import { getAssetById, getAssetEvents, initDB, saveEvent } from "../utils/database";

const PRESET_LOCATIONS = [
  "Delhi HQ",
  "Checkpoint Alpha",
  "Checkpoint Bravo",
  "Forward Base",
  "Unknown Field Location",
];

export default function LogEventScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [asset, setAsset] = useState(null);
  const [actionType, setActionType] = useState(""); // "DISPATCH" or "TAMPER"
  const [location, setLocation] = useState("");
  const [operator, setOperator] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [previousEvents, setPreviousEvents] = useState([]);

  useEffect(() => {
    initDB();
    loadAssetData();
  }, []);

  const loadAssetData = () => {
    const assetId = params.assetId;
    if (!assetId) {
      Alert.alert("Error", "No asset selected");
      router.back();
      return;
    }

    const assetData = getAssetById(assetId);
    setAsset(
      assetData || {
        id: assetId,
        type: params.assetType || "Unknown",
        batch: params.assetBatch || "Unknown",
      }
    );

    const events = getAssetEvents(assetId);
    setPreviousEvents(events);
  };

  const canSubmit =
    !loading &&
    actionType &&
    ((actionType === "DISPATCH" && location.trim().length > 0 && operator.trim().length > 0) ||
      (actionType === "TAMPER" && location.trim().length > 0));

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setLoading(true);
    try {
      const lastEvent =
        previousEvents.length > 0
          ? previousEvents[previousEvents.length - 1]
          : null;

      const previousHash = lastEvent ? lastEvent.signature : "0000000000000000";

      const eventData = {
        asset_id: asset.id,
        event_type: actionType,
        timestamp: Date.now(),
        location,
        operator,
        notes,
        previous_hash: previousHash,
      };

      const signature = signEvent(eventData);
      createEventHash(previousHash, eventData);

      const saveOperator = actionType === "DISPATCH" ? operator : "N/A";

saveEvent(asset.id, actionType === "TAMPER" ? "TAMPERED" : "DISPATCHED", signature, previousHash, location, saveOperator);

      Alert.alert(
        "✅ Event Logged",
        `${actionType === "DISPATCH" ? "Asset dispatched" : "Tamper reported"} successfully`,
        [
          {
            text: "Log Another",
            onPress: () => {
              setLocation("");
              setOperator("");
              setNotes("");
              setActionType("");
              loadAssetData();
            },
          },
          { text: "Home", onPress: () => router.replace("/") },
        ]
      );
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to log event");
    } finally {
      setLoading(false);
    }
  };

  if (!asset) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#00ff88" />
        <Text style={styles.loadingText}>Loading asset…</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* ASSET INFO */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>ASSET</Text>
        <Text style={styles.assetId}>{asset.id}</Text>
        <Text style={styles.meta}>Type: {asset.type}</Text>
        <Text style={styles.meta}>Previous Events: {previousEvents.length}</Text>
      </View>

      {/* ACTION SELECTION */}
      {!actionType && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Select Action</Text>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setActionType("DISPATCH")}
          >
            <Text style={styles.actionText}>🚚 Dispatch Asset</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setActionType("TAMPER")}
          >
            <Text style={styles.actionText}>⚠️ Report Tamper</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* FORM */}
      {actionType && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            {actionType === "DISPATCH" ? "Dispatch Asset" : "Report Tamper"}
          </Text>

          {/* LOCATION */}
          <Text style={styles.label}>Location {actionType === "DISPATCH" ? "(required)" : "(optional)"}</Text>
          {PRESET_LOCATIONS.map((loc) => (
            <TouchableOpacity
              key={loc}
              style={[
                styles.locationOption,
                location === loc && styles.locationSelected,
              ]}
              onPress={() => setLocation(loc)}
            >
              <Text
                style={[
                  styles.locationText,
                  location === loc && styles.locationTextSelected,
                ]}
              >
                {loc}
              </Text>
            </TouchableOpacity>
          ))}

          {/* OPERATOR only for Dispatch */}
          {actionType === "DISPATCH" && (
            <>
              <Text style={styles.label}>Operator (required)</Text>
              <TextInput
                value={operator}
                onChangeText={setOperator}
                placeholder="Operator name"
                placeholderTextColor="#666"
                style={styles.input}
              />
            </>
          )}

          {/* NOTES for Tamper */}
          {actionType === "TAMPER" && (
            <>
              <Text style={styles.label}>Notes (optional)</Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Describe tamper"
                placeholderTextColor="#666"
                style={[styles.input, { height: 80 }]}
                multiline
              />
            </>
          )}

          {/* SUBMIT */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              !canSubmit && styles.submitDisabled,
            ]}
            disabled={!canSubmit}
            onPress={handleSubmit}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.submitText}>
                {actionType === "DISPATCH" ? "🚚 Dispatch" : "⚠️ Report Tamper"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b0b0b" },
  content: { padding: 20 },
  loadingText: { color: "#fff", marginTop: 10 },

  card: {
    backgroundColor: "#141414",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#262626",
  },

  sectionTitle: {
    color: "#8a8a8a",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 10,
    letterSpacing: 1,
  },

  assetId: { color: "#00ff88", fontWeight: "800", marginBottom: 6 },
  meta: { color: "#ccc", fontSize: 13 },

  actionButton: {
    backgroundColor: "#00ff88",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    alignItems: "center",
  },
  actionText: { color: "#0b0b0b", fontWeight: "800", fontSize: 16 },

  label: { color: "#8a8a8a", fontSize: 12, fontWeight: "600", marginBottom: 6 },

  locationOption: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#333",
    marginBottom: 10,
  },
  locationSelected: { backgroundColor: "#00ff88", borderColor: "#00ff88" },
  locationText: { color: "#ccc", fontWeight: "600" },
  locationTextSelected: { color: "#000" },

  input: {
    backgroundColor: "#1f1f1f",
    borderRadius: 10,
    padding: 14,
    color: "#fff",
    marginBottom: 12,
  },

  submitButton: {
    backgroundColor: "#00ff88",
    padding: 18,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },
  submitDisabled: { opacity: 0.4 },
  submitText: { color: "#000", fontWeight: "800", fontSize: 16, letterSpacing: 0.5 },
});


