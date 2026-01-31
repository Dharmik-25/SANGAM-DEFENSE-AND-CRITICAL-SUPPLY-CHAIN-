import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { captureRef } from 'react-native-view-shot';
import { generateAssetId, generateQRData, signEvent } from '../utils/crypto';
import { initDB, saveAsset, saveEvent } from '../utils/database';

export default function CreateAssetScreen() {
  const router = useRouter();
  const [assetType, setAssetType] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [origin, setOrigin] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedAsset, setGeneratedAsset] = useState(null);
  const qrRef = useRef(null);


  // Initialize database on screen load
  useEffect(() => {
    initDB();
  }, []);

  const handleCreateAsset = async () => {
    // Validation
    if (!assetType.trim()) {
      Alert.alert('Error', 'Please enter asset type');
      return;
    }
    if (!batchNumber.trim()) {
      Alert.alert('Error', 'Please enter batch number');
      return;
    }

    setLoading(true);

    try {
      // Generate unique asset ID
      const assetId = await generateAssetId(assetType, batchNumber);
      
      // Save asset to database
      saveAsset(
        assetId,
        assetType,
        batchNumber,
        origin || 'Depot A'
      );

      // Create initial "REGISTERED" event
      const eventData = {
        asset_id: assetId,
        event_type: 'REGISTERED',
        timestamp: Date.now(),
        location: origin || 'Depot A'
      };
      
      const signature = signEvent(eventData);
      saveEvent(assetId, 'REGISTERED', signature, '0000', origin || 'Depot A', 'System');

      // Generate QR code data
      const qrData = generateQRData(assetId, assetType, batchNumber);

      // Set generated asset for display
      setGeneratedAsset({
        id: assetId,
        type: assetType,
        batch: batchNumber,
        qrData: qrData,
        origin: origin || 'Depot A'
      });

      Alert.alert(
        'Success! ✅',
        `Asset created: ${assetId}`,
        [{ text: 'OK' }]
      );

    } catch (error) {
      console.error('Error creating asset:', error);
      Alert.alert('Error', 'Failed to create asset. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnother = () => {
    setAssetType('');
    setBatchNumber('');
    setOrigin('');
    setGeneratedAsset(null);
  };

  const shareQRCode = async () => {
  try {
    const uri = await captureRef(qrRef, {
      format: 'png',
      quality: 1,
    });

    if (!(await Sharing.isAvailableAsync())) {
      Alert.alert('Sharing not available on this device');
      return;
    }

    await Sharing.shareAsync(uri, {
      mimeType: 'image/png',
      dialogTitle: `Share ${generatedAsset.id} QR Code`,
    });

  } catch (error) {
    console.error('QR SHARE ERROR:', error);
    Alert.alert(
      'Error',
      error?.message || 'Failed to share QR code'
    );
  }
};



  if (generatedAsset) {
    // Show created asset with QR code
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <View style={styles.successContainer}>
          <Text style={styles.successTitle}>✅ Asset Created!</Text>
          
          <View style={styles.assetInfo}>
            <Text style={styles.label}>Asset ID:</Text>
            <Text style={styles.assetId}>{generatedAsset.id}</Text>
          </View>

          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Type:</Text>
              <Text style={styles.detailValue}>{generatedAsset.type}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Batch:</Text>
              <Text style={styles.detailValue}>{generatedAsset.batch}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Origin:</Text>
              <Text style={styles.detailValue}>{generatedAsset.origin}</Text>
            </View>
          </View>

          <View style={styles.qrContainer}>
            <Text style={styles.qrLabel}>Scan to Track Asset:</Text>

          <View 
             ref ={qrRef}
             collapsable={false}
              style={styles.qrCodeWrapper}
          >
              <QRCode
                value={generatedAsset.qrData}
                size={220}
                color="#000"
                backgroundColor="#fff"
              />
            </View>
            <Text style={styles.qrHint}>📸 Save or print this QR code</Text>
          </View>

          <TouchableOpacity
  style={styles.shareButton}
  onPress={shareQRCode}
>
  <Text style={styles.buttonText}>📤 Share QR via WhatsApp</Text>
</TouchableOpacity>


          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={handleCreateAnother}
          >
            <Text style={styles.buttonText}>➕ Create Another Asset</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>🏠 Back to Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Show create asset form
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>Create New Asset</Text>
        <Text style={styles.subtitle}>Enter asset details to generate blockchain ID</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Asset Type *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Ammunition Crate, Fuel Barrel, Medical Kit"
            placeholderTextColor="#666"
            value={assetType}
            onChangeText={setAssetType}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Batch Number *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., BATCH-2026-001"
            placeholderTextColor="#666"
            value={batchNumber}
            onChangeText={setBatchNumber}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Origin Location (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Depot A, Factory Mumbai"
            placeholderTextColor="#666"
            value={origin}
            onChangeText={setOrigin}
          />
        </View>

        <TouchableOpacity 
          style={[styles.createButton, loading && styles.createButtonDisabled]}
          onPress={handleCreateAsset}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.createButtonText}>🔐 Generate Asset ID & QR Code</Text>
          )}
        </TouchableOpacity>

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>ℹ️ How it works:</Text>
          <Text style={styles.infoText}>
            1. Enter asset details{'\n'}
            2. System generates unique cryptographic ID{'\n'}
            3. QR code created for scanning{'\n'}
            4. Asset registered on local blockchain{'\n'}
            5. Print/attach QR code to physical asset
          </Text>
        </View>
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
  },
  formContainer: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00ff88',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 30,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#00ff88',
    marginBottom: 8,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 8,
    padding: 15,
    color: '#fff',
    fontSize: 16,
  },

  createButton: {
    backgroundColor: '#00ff88',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  createButtonDisabled: {
    opacity: 0.5,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',

  },
  infoBox: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 10,
    padding: 15,
    marginTop: 10,
  },
  infoTitle: {
    fontSize: 14,
    color: '#00ff88',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 13,
    color: '#888',
    lineHeight: 20,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00ff88',
    marginBottom: 30,
    textAlign: 'center',
  },
  assetInfo: {
    width: '100%',
    backgroundColor: '#1a1a1a',
    borderWidth: 2,
    borderColor: '#00ff88',
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    color: '#888',
    marginBottom: 5,
  },
  assetId: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00ff88',
  },
  detailsContainer: {
    width: '100%',
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 10,
    padding: 15,
    marginBottom: 30,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 14,
    color: '#888',
  },
  detailValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: 'bold',
  },
  qrContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  qrLabel: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 15,
    fontWeight: 'bold',
  },
  qrCodeWrapper: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 15,
    marginBottom: 15,
  },
  qrHint: {
    fontSize: 12,
    color: '#888',
  },
  primaryButton: {
    backgroundColor: '#00ff88',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
    width: '100%',
  },
  secondaryButton: {
    backgroundColor: '#2a2a2a',
    borderWidth: 2,
    borderColor: '#00ff88',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },

  shareButton: {
  backgroundColor: '#25D366', // WhatsApp green
  padding: 18,
  borderRadius: 10,
  marginTop: 15,
  marginBottom: 15,
  width: '100%',
  alignItems: 'center',
  },
});