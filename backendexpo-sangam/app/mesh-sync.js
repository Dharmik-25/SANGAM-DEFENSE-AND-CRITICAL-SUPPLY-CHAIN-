import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { meshNetwork } from '../utils/mesh';
import { getDBStats } from '../utils/database';

export default function MeshSyncScreen() {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);
  const [status, setStatus] = useState('Ready to sync');
  const [stats, setStats] = useState({ sent: 0, received: 0 });
  const [devices, setDevices] = useState([]);
  const [dbStats, setDbStats] = useState({ pendingSync: 0 });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = () => {
    const data = getDBStats();
    setDbStats(data);
  };

  const handleMeshSync = async () => {
    setSyncing(true);
    setStatus('Initializing Bluetooth...');
    setDevices([]);

    try {
      // Initialize Bluetooth
      const initialized = await meshNetwork.initialize();
      if (!initialized) {
        setStatus('❌ Bluetooth permission denied');
        setSyncing(false);
        return;
      }

      setStatus('📢 Advertising & scanning for devices...');
      
      // Sync with nearby devices
      const result = await meshNetwork.syncWithNearbyDevices();

      if (result.error) {
        setStatus(`❌ Error: ${result.error}`);
      } else {
        setStats({ sent: result.sent, received: result.received });
        setStatus('✅ Sync complete!');
      }

      loadStats();
    } catch (error) {
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>📡 Mesh Networking</Text>
        <Text style={styles.subtitle}>Bluetooth Device-to-Device Sync</Text>
      </View>

      {/* Info Card */}
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>ℹ️ How it works:</Text>
        <Text style={styles.infoText}>
          1. Enable Bluetooth on your device{'\n'}
          2. Tap "Start Mesh Sync" below{'\n'}
          3. Device will advertise and scan for nearby SANGAM devices{'\n'}
          4. Events will sync automatically{'\n'}
          5. Works WITHOUT internet!
        </Text>
      </View>

      {/* Stats Card */}
      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>Current Status</Text>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Pending Events:</Text>
          <Text style={styles.statValue}>{dbStats.pendingSync}</Text>
        </View>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Last Sync Sent:</Text>
          <Text style={styles.statValue}>{stats.sent}</Text>
        </View>
        <View style={styles.statRow}>
          <Text style={styles.statLabel}>Last Sync Received:</Text>
          <Text style={styles.statValue}>{stats.received}</Text>
        </View>
      </View>

      {/* Status Display */}
      <View style={styles.statusCard}>
        <Text style={styles.statusText}>{status}</Text>
        {syncing && <ActivityIndicator size="large" color="#00ff88" style={styles.loader} />}
      </View>

      {/* Sync Button */}
      <TouchableOpacity
        style={[styles.syncButton, syncing && styles.syncButtonDisabled]}
        onPress={handleMeshSync}
        disabled={syncing}
      >
        <Text style={styles.syncButtonText}>
          {syncing ? '🔄 Syncing...' : '📡 Start Mesh Sync'}
        </Text>
      </TouchableOpacity>

      {/* Warning */}
      <View style={styles.warningCard}>
        <Text style={styles.warningTitle}>⚠️ Requirements:</Text>
        <Text style={styles.warningText}>
          • Bluetooth must be enabled{'\n'}
          • Location permission required (Android){'\n'}
          • Both devices must be within 10m range{'\n'}
          • Other device must also be running SANGAM
        </Text>
      </View>

      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backButtonText}>🏠 Back to Home</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f0f',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00ff88',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
  },
  infoCard: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#00ff88',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00ff88',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#888',
    lineHeight: 22,
  },
  statsCard: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statLabel: {
    fontSize: 14,
    color: '#888',
  },
  statValue: {
    fontSize: 14,
    color: '#00ff88',
    fontWeight: 'bold',
  },
  statusCard: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
  },
  loader: {
    marginTop: 15,
  },
  syncButton: {
    backgroundColor: '#00ff88',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  syncButtonDisabled: {
    opacity: 0.5,
  },
  syncButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  warningCard: {
    backgroundColor: '#2a1a1a',
    borderWidth: 1,
    borderColor: '#ff8800',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ff8800',
    marginBottom: 10,
  },
  warningText: {
    fontSize: 13,
    color: '#888',
    lineHeight: 20,
  },
  backButton: {
    backgroundColor: '#2a2a2a',
    borderWidth: 2,
    borderColor: '#555',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});