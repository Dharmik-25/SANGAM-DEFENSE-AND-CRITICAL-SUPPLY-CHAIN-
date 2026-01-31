import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { getAllAssets, getAssetEvents, initDB } from '../utils/database';

export default function AllAssetsScreen() {
  const router = useRouter();
  const [assets, setAssets] = useState([]);
  const [filteredAssets, setFilteredAssets] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    initDB();
    loadAssets();
  }, []);

  useEffect(() => {
    // Filter assets based on search
    if (searchQuery.trim() === '') {
      setFilteredAssets(assets);
    } else {
      const filtered = assets.filter(asset => 
        asset.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        asset.batch.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredAssets(filtered);
    }
  }, [searchQuery, assets]);

  const loadAssets = () => {
    const allAssets = getAllAssets();
    
    // Enrich with event counts
    const enrichedAssets = allAssets.map(asset => {
      const events = getAssetEvents(asset.id);
      return {
        ...asset,
        eventCount: events.length,
        lastEvent: events.length > 0 ? events[events.length - 1] : null
      };
    });
    
    setAssets(enrichedAssets);
    setFilteredAssets(enrichedAssets);
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const getEventTypeColor = (eventType) => {
    const colors = {
      'REGISTERED': '#888',
      'DISPATCH': '#00ff88',
      'TRANSIT': '#ffaa00',
      'CHECKPOINT': '#00aaff',
      'DELIVERED': '#00ff88',
      'INSPECTION': '#ff00aa',
      'TRANSFER': '#aa00ff'
    };
    return colors[eventType] || '#888';
  };

  const renderAssetCard = ({ item }) => (
    <TouchableOpacity
      style={styles.assetCard}
      onPress={() => {
        router.push({
          pathname: '/view-history',
          params: { assetId: item.id }
        });
      }}
    >
      {/* Asset Header */}
      <View style={styles.cardHeader}>
        <View style={styles.assetIdContainer}>
          <Text style={styles.assetId}>{item.id}</Text>
          <View style={styles.eventCountBadge}>
            <Text style={styles.eventCountText}>{item.eventCount} events</Text>
          </View>
        </View>
      </View>

      {/* Asset Details */}
      <View style={styles.cardBody}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📦 Type:</Text>
          <Text style={styles.detailValue}>{item.type}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>🏷️ Batch:</Text>
          <Text style={styles.detailValue}>{item.batch}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📍 Origin:</Text>
          <Text style={styles.detailValue}>{item.origin}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📅 Created:</Text>
          <Text style={styles.detailValue}>{formatDate(item.created_at)}</Text>
        </View>
      </View>

      {/* Last Event */}
      {item.lastEvent && (
        <View style={styles.lastEventContainer}>
          <Text style={styles.lastEventLabel}>Last Event:</Text>
          <View style={styles.lastEventBadge}>
            <Text style={[
              styles.lastEventType,
              { color: getEventTypeColor(item.lastEvent.event_type) }
            ]}>
              {item.lastEvent.event_type}
            </Text>
            {item.lastEvent.location && (
              <Text style={styles.lastEventLocation}>• {item.lastEvent.location}</Text>
            )}
          </View>
        </View>
      )}

      {/* Tap to view */}
      <View style={styles.cardFooter}>
        <Text style={styles.tapHint}>👆 Tap to view full history</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header with count */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>All Assets</Text>
        <Text style={styles.headerCount}>{filteredAssets.length} total</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Search by ID, Type, or Batch..."
          placeholderTextColor="#666"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Assets List */}
      {filteredAssets.length === 0 ? (
        <View style={styles.emptyState}>
          {searchQuery ? (
            <>
              <Text style={styles.emptyText}>No assets found</Text>
              <Text style={styles.emptySubtext}>Try a different search term</Text>
            </>
          ) : (
            <>
              <Text style={styles.emptyText}>No assets created yet</Text>
              <Text style={styles.emptySubtext}>Create your first asset to get started</Text>
              <TouchableOpacity 
                style={styles.createButton}
                onPress={() => router.push('/create-asset')}
              >
                <Text style={styles.createButtonText}>📦 Create Asset</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredAssets}
          renderItem={renderAssetCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f0f',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00ff88',
  },
  headerCount: {
    fontSize: 16,
    color: '#888',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  searchInput: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 10,
    padding: 15,
    color: '#fff',
    fontSize: 16,
  },
  listContent: {
    padding: 20,
    paddingTop: 10,
  },
  assetCard: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 12,
    marginBottom: 15,
    overflow: 'hidden',
  },
  cardHeader: {
    backgroundColor: '#151515',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  assetIdContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  assetId: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#00ff88',
    flex: 1,
  },
  eventCountBadge: {
    backgroundColor: '#00ff88',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  eventCountText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#000',
  },
  cardBody: {
    padding: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 13,
    color: '#888',
  },
  detailValue: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '500',
  },
  lastEventContainer: {
    backgroundColor: '#0a0a0a',
    padding: 12,
    marginHorizontal: 15,
    marginBottom: 15,
    borderRadius: 8,
  },
  lastEventLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 5,
  },
  lastEventBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastEventType: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  lastEventLocation: {
    fontSize: 12,
    color: '#888',
    marginLeft: 5,
  },
  cardFooter: {
    backgroundColor: '#0a0a0a',
    padding: 10,
    alignItems: 'center',
  },
  tapHint: {
    fontSize: 11,
    color: '#666',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#888',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  createButton: {
    backgroundColor: '#00ff88',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
});