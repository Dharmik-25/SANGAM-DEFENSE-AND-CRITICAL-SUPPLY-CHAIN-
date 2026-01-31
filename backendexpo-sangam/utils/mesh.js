import { getAllAssets, getUnsyncedEvents, saveEvent } from './database';

// DEMO: Simulated mesh network for hackathon presentation
// In production, this would use actual Bluetooth Low Energy

class MeshNetworkSimulation {
  constructor() {
    this.isSimulating = false;
    this.simulatedDevices = [
      { id: 'DEVICE-ALPHA', name: 'SANGAM-Soldier-01', distance: '5m' },
      { id: 'DEVICE-BETA', name: 'SANGAM-Soldier-02', distance: '8m' },
      { id: 'DEVICE-GAMMA', name: 'SANGAM-Command-01', distance: '12m' },
    ];
  }

  // Simulate Bluetooth initialization
  async initialize() {
    console.log('🔄 Initializing mesh network (DEMO MODE)...');
    await this.delay(1000);
    console.log('✅ Mesh network ready');
    return true;
  }

  // Simulate device discovery
  async scanForDevices(onDeviceFound, duration = 5000) {
    console.log('🔍 Scanning for nearby SANGAM devices...');
    
    // Simulate finding devices one by one
    for (let i = 0; i < this.simulatedDevices.length; i++) {
      await this.delay(1500);
      const device = this.simulatedDevices[i];
      console.log(`📱 Found: ${device.name} (${device.distance})`);
      if (onDeviceFound) {
        onDeviceFound(device);
      }
    }

    await this.delay(500);
    console.log('🛑 Scan complete');
    return this.simulatedDevices;
  }

  // Simulate connecting to device
  async connectToDevice(deviceId) {
    console.log(`🔗 Connecting to ${deviceId}...`);
    await this.delay(800);
    console.log('✅ Connected');
    return { id: deviceId, connected: true };
  }

  // Simulate sending events
  async sendEvents(device, events) {
    console.log(`📤 Sending ${events.length} events to ${device.name || device.id}...`);
    await this.delay(1200);
    console.log('✅ Events sent successfully');
    return true;
  }

  // Simulate receiving events from other device
  async receiveEventsFromDevice(device) {
    console.log(`📥 Receiving events from ${device.name || device.id}...`);
    await this.delay(1000);
    
    // Simulate receiving 2-3 random events
    const receivedCount = Math.floor(Math.random() * 3) + 1;
    console.log(`✅ Received ${receivedCount} events`);
    
    // Create simulated events to save
    const assets = getAllAssets();
    if (assets.length > 0) {
      const randomAsset = assets[Math.floor(Math.random() * assets.length)];
      
      for (let i = 0; i < receivedCount; i++) {
        const eventTypes = ['TRANSIT', 'CHECKPOINT', 'INSPECTION'];
        const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        
        try {
          saveEvent(
            randomAsset.id,
            eventType,
            `SIM-${Date.now()}-${i}`,
            '0000',
            `Location-${device.id}`,
            `Operator-${device.name}`,
            'Received via mesh network'
          );
        } catch (error) {
          console.error('Error saving simulated event:', error);
        }
      }
    }
    
    return receivedCount;
  }

  // Main sync function with full simulation
  async syncWithNearbyDevices(onProgress) {
    try {
      this.isSimulating = true;
      
      if (onProgress) onProgress('Initializing mesh network...');
      await this.initialize();

      if (onProgress) onProgress('Getting unsynced events...');
      const unsyncedEvents = getUnsyncedEvents();
      console.log(`📦 Found ${unsyncedEvents.length} unsynced events`);

      if (unsyncedEvents.length === 0) {
        if (onProgress) onProgress('No events to sync');
        return { sent: 0, received: 0, devices: 0 };
      }

      if (onProgress) onProgress('Scanning for nearby devices...');
      const devices = await this.scanForDevices(
        (device) => {
          if (onProgress) onProgress(`Found: ${device.name}`);
        },
        5000
      );

      console.log(`📱 Discovered ${devices.length} devices`);

      let totalSent = 0;
      let totalReceived = 0;

      // Sync with each device
      for (const device of devices) {
        if (onProgress) onProgress(`Connecting to ${device.name}...`);
        const connected = await this.connectToDevice(device.id);
        
        if (connected) {
          // Send our events
          if (onProgress) onProgress(`Sending to ${device.name}...`);
          const sent = await this.sendEvents(device, unsyncedEvents);
          if (sent) {
            totalSent += unsyncedEvents.length;
          }

          // Receive their events
          if (onProgress) onProgress(`Receiving from ${device.name}...`);
          const received = await this.receiveEventsFromDevice(device);
          totalReceived += received;

          await this.delay(500);
        }
      }

      if (onProgress) onProgress('✅ Mesh sync complete!');
      console.log(`✅ Sync complete: Sent ${totalSent} events, Received ${totalReceived} events`);

      return { 
        sent: totalSent, 
        received: totalReceived, 
        devices: devices.length 
      };

    } catch (error) {
      console.error('❌ Mesh sync error:', error);
      return { sent: 0, received: 0, devices: 0, error: error.message };
    } finally {
      this.isSimulating = false;
    }
  }

  // Helper: delay function
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Check if simulation is running
  isRunning() {
    return this.isSimulating;
  }
}

export const meshNetwork = new MeshNetworkSimulation();