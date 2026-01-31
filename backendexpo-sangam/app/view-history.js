import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getAssetById, getAssetEvents, initDB } from '../utils/database';

export default function ViewHistoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [asset, setAsset] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initDB();
    loadAssetHistory();
  }, []);

  const loadAssetHistory = () => {
    const assetId = params.assetId;
    
    if (!assetId) {
      setLoading(false);
      return;
    }

    // Load asset
    const assetData = getAssetById(assetId);
    if (assetData) {
      setAsset(assetData);
    }

    // Load events
    const eventData = getAssetEvents(assetId);
    setEvents(eventData);
    setLoading(false);
  };

  const getEventIcon = (eventType) => {
    const icons = {
      'REGISTERED': '📝',
      'DISPATCH': '📦',
      'TRANSIT': '🚚',
      'CHECKPOINT': '🛑',
      'DELIVERED': '✅',
      'INSPECTION': '🔍',
      'TRANSFER': '🔄'
    };
    return icons[eventType] || '📌';
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatSignature = (signature) => {
    if (!signature) return 'N/A';
    return `${signature.substring(0, 16)}...${signature.substring(signature.length - 8)}`;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#00ff88" />
        <Text style={styles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  if (!asset && events.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>No asset history found</Text>
        <TouchableOpacity 
          style={styles.button}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Asset Header */}
      {asset && (
        <View style={styles.assetHeader}>
          <Text style={styles.sectionTitle}>Asset Information</Text>
          <View style={styles.assetCard}>
            <Text style={styles.assetId}>{asset.id}</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Type:</Text>
              <Text style={styles.detailValue}>{asset.type}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Batch:</Text>
              <Text style={styles.detailValue}>{asset.batch}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Origin:</Text>
              <Text style={styles.detailValue}>{asset.origin}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Total Events:</Text>
              <Text style={[styles.detailValue, styles.eventCount]}>{events.length}</Text>
            </View>
          </View>
        </View>
      )}

      {/* Event Timeline */}
      <View style={styles.timelineSection}>
        <Text style={styles.sectionTitle}>📊 Event Chain (Timeline)</Text>
        <Text style={styles.subtitle}>
          Cryptographically chained events • Tamper-proof
        </Text>

        {events.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No events logged yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Scan this asset's QR code and log the first event
            </Text>
          </View>
        ) : (
          <View style={styles.timeline}>
            {events.map((event, index) => (
              <View key={event.id} style={styles.timelineItem}>
                {/* Timeline Line */}
                {index < events.length - 1 && (
                  <View style={styles.timelineLine} />
                )}

                {/* Event Card */}
                <View style={styles.eventCard}>
                  {/* Event Header */}
                  <View style={styles.eventHeader}>
                    <View style={styles.eventTitleRow}>
                      <Text style={styles.eventIcon}>
                        {getEventIcon(event.event_type)}
                      </Text>
                      <Text style={styles.eventType}>{event.event_type}</Text>
                    </View>
                    <View style={styles.eventBadge}>
                      <Text style={styles.eventNumber}>#{index + 1}</Text>
                    </View>
                  </View>

                  {/* Event Details */}
                  <View style={styles.eventDetails}>
                    <View style={styles.eventDetailRow}>
                      <Text style={styles.eventDetailLabel}>⏰ Timestamp:</Text>
                      <Text style={styles.eventDetailValue}>
                        {formatTimestamp(event.timestamp)}
                      </Text>
                    </View>

                    {event.location && (
                      <View style={styles.eventDetailRow}>
                        <Text style={styles.eventDetailLabel}>📍 Location:</Text>
                        <Text style={styles.eventDetailValue}>{event.location}</Text>
                      </View>
                    )}

                    {event.operator && (
                      <View style={styles.eventDetailRow}>
                        <Text style={styles.eventDetailLabel}>👤 Operator:</Text>
                        <Text style={styles.eventDetailValue}>{event.operator}</Text>
                      </View>
                    )}

                    {event.device_id && (
                      <View style={styles.eventDetailRow}>
                        <Text style={styles.eventDetailLabel}>📱 Device:</Text>
                        <Text style={styles.eventDetailValue}>{event.device_id}</Text>
                      </View>
                    )}

                    {/* Crypto Details */}
                    <View style={styles.cryptoSection}>
                      <Text style={styles.cryptoTitle}>🔐 Cryptographic Proof</Text>
                      
                      <View style={styles.cryptoDetailRow}>
                        <Text style={styles.cryptoLabel}>Signature:</Text>
                        <Text style={styles.cryptoValue}>
                          {formatSignature(event.signature)}
                        </Text>
                      </View>

                      {index > 0 && (
                        <View style={styles.cryptoDetailRow}>
                          <Text style={styles.cryptoLabel}>Chained to:</Text>
                          <Text style={styles.cryptoValue}>
                            Event #{index}
                          </Text>
                        </View>
                      )}

                      <View style={styles.syncStatus}>
                        <Text style={styles.syncLabel}>
                          {event.synced ? '✅ Synced to Blockchain' : '⏳ Pending Sync'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => {
            router.push({
              pathname: '/log-event',
              params: { assetId: asset?.id || params.assetId }
            });
          }}
        >
          <Text style={styles.buttonText}>📝 Log New Event</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryButton}
          onPress={() => router.push('/scan-qr')}
        >
          <Text style={styles.buttonText}>📸 Scan Another Asset</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.tertiaryButton}
          onPress={() => router.replace('/')}
        >
          <Text style={styles.buttonText}>🏠 Back to Home</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f0f',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 20,
  },
  emptyText: {
    color: '#888',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 100,
  },
  assetHeader: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00ff88',
    marginBottom: 15,
  },
  subtitle: {
    fontSize: 13,
    color: '#888',
    marginBottom: 20,
  },
  assetCard: {
    backgroundColor: '#1a1a1a',
    borderWidth: 2,
    borderColor: '#00ff88',
    borderRadius: 10,
    padding: 15,
  },
  assetId: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#00ff88',
    marginBottom: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  detailLabel: {
    fontSize: 13,
    color: '#888',
  },
  detailValue: {
    fontSize: 13,
    color: '#fff',
    fontWeight: 'bold',
  },
  eventCount: {
    color: '#00ff88',
  },
  timelineSection: {
    marginBottom: 30,
  },
  timeline: {
    position: 'relative',
  },
  timelineItem: {
    position: 'relative',
    marginBottom: 20,
    paddingLeft: 30,
  },
  timelineLine: {
    position: 'absolute',
    left: 13,
    top: 40,
    bottom: -20,
    width: 2,
    backgroundColor: '#00ff88',
  },
  eventCard: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 10,
    padding: 15,
    marginLeft: 15,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  eventTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  eventType: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00ff88',
  },
  eventBadge: {
    backgroundColor: '#00ff88',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  eventNumber: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000',
  },
  eventDetails: {
    marginBottom: 10,
  },
  eventDetailRow: {
    marginBottom: 8,
  },
  eventDetailLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  eventDetailValue: {
    fontSize: 14,
    color: '#fff',
  },
  cryptoSection: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  cryptoTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#00ff88',
    marginBottom: 10,
  },
  cryptoDetailRow: {
    marginBottom: 6,
  },
  cryptoLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 2,
  },
  cryptoValue: {
    fontSize: 12,
    color: '#888',
    fontFamily: 'monospace',
  },
  syncStatus: {
    marginTop: 10,
    padding: 8,
    backgroundColor: '#0a0a0a',
    borderRadius: 5,
  },
  syncLabel: {
    fontSize: 11,
    color: '#888',
    textAlign: 'center',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#888',
    marginBottom: 10,
  },
  emptyStateSubtext: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
  },
  actionSection: {
    marginTop: 20,
  },
  primaryButton: {
    backgroundColor: '#00ff88',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  secondaryButton: {
    backgroundColor: '#2a2a2a',
    borderWidth: 2,
    borderColor: '#00ff88',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  tertiaryButton: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#555',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#00ff88',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});