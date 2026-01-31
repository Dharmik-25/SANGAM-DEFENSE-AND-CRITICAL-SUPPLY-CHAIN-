import { Camera, CameraView } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getAssetById } from '../utils/database';

export default function ScanQRScreen() {
  const router = useRouter();
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [scannedAsset, setScannedAsset] = useState(null);

  useEffect(() => {
    requestCameraPermission();
  }, []);

  const requestCameraPermission = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const handleBarcodeScanned = ({ data }) => {
    if (scanned) return; // Prevent multiple scans
    
    setScanned(true);
    
    try {
      // Parse QR code data
      const assetData = JSON.parse(data);
      
      // Validate it's our QR code format
      if (!assetData.id || !assetData.id.startsWith('ASSET-')) {
        Alert.alert(
          'Invalid QR Code',
          'This is not a SANGAM asset QR code.',
          [{ text: 'Scan Again', onPress: () => setScanned(false) }]
        );
        return;
      }

      // Fetch asset from database
      const asset = getAssetById(assetData.id);
      
      if (!asset) {
        Alert.alert(
          'Asset Not Found',
          `Asset ${assetData.id} not found in local database. This asset may have been created on another device.`,
          [
            { text: 'Cancel', onPress: () => setScanned(false) },
            { 
              text: 'Create Event Anyway', 
              onPress: () => {
                // Navigate to log event with scanned data
                router.push({
                  pathname: '/log-event',
                  params: { 
                    assetId: assetData.id,
                    assetType: assetData.type,
                    assetBatch: assetData.batch 
                  }
                });
              }
            }
          ]
        );
        return;
      }

      // Asset found - show details
      setScannedAsset(asset);

    } catch (error) {
      console.error('Error parsing QR code:', error);
      Alert.alert(
        'Scan Error',
        'Could not read QR code. Please try again.',
        [{ text: 'OK', onPress: () => setScanned(false) }]
      );
    }
  };

  const handleLogEvent = () => {
    router.push({
      pathname: '/log-event',
      params: { 
        assetId: scannedAsset.id,
        assetType: scannedAsset.type,
        assetBatch: scannedAsset.batch 
      }
    });
  };

  const handleViewHistory = () => {
    router.push({
      pathname: '/view-history',
      params: { assetId: scannedAsset.id }
    });
  };

  // Permission not determined yet
  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#00ff88" />
        <Text style={styles.text}>Requesting camera permission...</Text>
      </View>
    );
  }

  // Permission denied
  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>❌ Camera Permission Denied</Text>
        <Text style={styles.errorSubtext}>
          Please enable camera access in your phone settings to scan QR codes.
        </Text>
        <TouchableOpacity 
          style={styles.button}
          onPress={requestCameraPermission}
        >
          <Text style={styles.buttonText}>Request Permission Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Show scanned asset details
  if (scannedAsset) {
    return (
      <View style={styles.container}>
        <View style={styles.resultContainer}>
          <Text style={styles.successTitle}>✅ Asset Scanned!</Text>
          
          <View style={styles.assetInfo}>
            <Text style={styles.label}>Asset ID:</Text>
            <Text style={styles.assetId}>{scannedAsset.id}</Text>
          </View>

          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Type:</Text>
              <Text style={styles.detailValue}>{scannedAsset.type}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Batch:</Text>
              <Text style={styles.detailValue}>{scannedAsset.batch}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Origin:</Text>
              <Text style={styles.detailValue}>{scannedAsset.origin}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Created:</Text>
              <Text style={styles.detailValue}>
                {new Date(scannedAsset.created_at).toLocaleString()}
              </Text>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={handleLogEvent}
          >
            <Text style={styles.buttonText}>📝 Log Event for This Asset</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={handleViewHistory}
          >
            <Text style={styles.buttonText}>📊 View Asset History</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.tertiaryButton}
            onPress={() => {
              setScannedAsset(null);
              setScanned(false);
            }}
          >
            <Text style={styles.buttonText}>🔄 Scan Another QR Code</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Show camera view
  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.scanArea}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
            
            <Text style={styles.scanText}>
              {scanned ? 'Processing...' : 'Point camera at QR code'}
            </Text>
          </View>
          
          <View style={styles.instructionsContainer}>
            <Text style={styles.instructions}>
              📦 Scan SANGAM asset QR codes to track logistics
            </Text>
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f0f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  camera: {
    flex: 1,
    width: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    width: 280,
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#00ff88',
    borderWidth: 4,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  scanText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 5,
  },
  instructionsContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
  },
  instructions: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: 15,
    borderRadius: 10,
  },
  text: {
    color: '#fff',
    fontSize: 16,
    marginTop: 20,
  },
  errorText: {
    color: '#ff4444',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  errorSubtext: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 40,
    marginBottom: 30,
  },
  resultContainer: {
    width: '90%',
    alignItems: 'center',
  },
  successTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00ff88',
    marginBottom: 30,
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
    fontSize: 16,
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
    marginBottom: 15,
    width: '100%',
  },
  tertiaryButton: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#555',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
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