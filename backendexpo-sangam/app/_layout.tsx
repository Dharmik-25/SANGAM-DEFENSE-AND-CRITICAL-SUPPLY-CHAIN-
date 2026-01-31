import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#1a1a1a' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen 
        name="index" 
        options={{ title: 'SANGAM - Field Operations' }} 
      />
      <Stack.Screen 
        name="create-asset" 
        options={{ title: 'Create New Asset' }} 
      />
      <Stack.Screen 
        name="scan-qr" 
        options={{ title: 'Scan Asset QR' }} 
      />
      <Stack.Screen 
        name="log-event" 
        options={{ title: 'Log Event' }} 
      />
      <Stack.Screen 
        name="all-assets" 
        options={{ title: 'All Assets' }} 
        
      />

      <Stack.Screen 
        name="mesh-sync" 
        options={{ title: 'Mesh Sync (Bluetooth)' }}
      />

    </Stack>
  );
}