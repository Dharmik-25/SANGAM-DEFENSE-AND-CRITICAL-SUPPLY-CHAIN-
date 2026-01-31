import CryptoJS from 'crypto-js';
import * as Crypto from 'expo-crypto';

// Generate unique asset ID
export const generateAssetId = async (type, batch) => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 10).toUpperCase();
  const data = `${type}-${batch}-${timestamp}-${random}`;
  
  // Use Expo's crypto for hashing
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    data
  );
  
  // Take first 12 characters of hash for readable ID
  const shortHash = hash.substring(0, 12).toUpperCase();
  return `ASSET-${shortHash}`;
};

// Sign event data (simplified ECDSA simulation)
export const signEvent = (eventData) => {
  // In production, this would use actual ECDSA with hardware keys
  // For MVP, we're using HMAC-SHA256 as proof of concept
  const deviceKey = 'DEVICE_SECRET_KEY_' + Math.random().toString(36);
  const dataString = JSON.stringify(eventData);
  const signature = CryptoJS.HmacSHA256(dataString, deviceKey).toString();
  return signature;
};

// Verify signature
export const verifySignature = (eventData, signature) => {
  // In production, this would verify against public key
  // For MVP, we're just checking signature exists and is valid format
  return signature && signature.length === 64; // SHA256 hash length
};

// Create event hash chain
export const createEventHash = (previousHash, eventData) => {
  const combined = previousHash + JSON.stringify(eventData);
  return CryptoJS.SHA256(combined).toString();
};

// Generate QR code data
export const generateQRData = (assetId, type, batch) => {
  return JSON.stringify({
    id: assetId,
    type: type,
    batch: batch,
    created: Date.now(),
    version: '1.0'
  });
};