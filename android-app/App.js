import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

import appConfig from './assets/config.json';

const App = () => {
  const [isReady, setIsReady] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    // Monitor network status
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected);
    });

    // Initialize app with hybrid online/offline support
    const initApp = async () => {
      try {
        // Load initial data into cache
        await AsyncStorage.setItem('appConfig', JSON.stringify(appConfig));
        
        // Try to sync with server if online
        if (isOnline && appConfig.database.url) {
          console.log('Online - will sync with external database');
        } else {
          console.log('Offline - using cached data');
        }
        
        setIsReady(true);
      } catch (error) {
        console.error('Failed to init app:', error);
        setIsReady(true); // Continue anyway with defaults
      }
    };

    initApp();
    return () => unsubscribe();
  }, []);

  // Inject JavaScript for hybrid online/offline support
  const injectedJS = `
    (function() {
      let cachedData = {};
      
      // Load cached data from AsyncStorage
      AsyncStorage.getItem('appConfig').then(config => {
        if (config) {
          const parsed = JSON.parse(config);
          cachedData = parsed.initialData || {};
        }
      });

      // Override fetch for hybrid online/offline
      const originalFetch = window.fetch;
      window.fetch = async function(...args) {
        const url = args[0];
        
        // Check if this is an entity API call
        if (url.includes('/entities/') || url.includes('base44')) {
          try {
            // Try online first
            const response = await originalFetch(...args);
            if (response.ok) {
              const data = await response.clone().json();
              // Cache for offline use
              const entityName = url.match(/entities\/(\w+)/)?.[1];
              if (entityName && Array.isArray(data)) {
                cachedData[entityName] = data;
                AsyncStorage.setItem('cache_' + entityName, JSON.stringify(data));
              }
              return response;
            }
          } catch (e) {
            console.log('Offline mode - using cache');
          }
          
          // Fallback to offline cache
          const entityName = url.match(/entities\/(\w+)/)?.[1];
          if (entityName && cachedData[entityName]) {
            return {
              ok: true,
              json: async () => cachedData[entityName]
            };
          }
        }
        
        // For non-entity requests, use original fetch
        return originalFetch(...args);
      };
    })();
  `;

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' }}>
        <ActivityIndicator size="large" color="#ff6b81" />
        <Text style={{ color: '#fff', marginTop: 16 }}>Loading VELU...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <WebView
        source={{ uri: 'file:///android_asset/index.html' }}
        injectedJavaScript={injectedJS}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowFileAccess={true}
        originWhitelist={['*']}
        style={{ flex: 1 }}
      />
      {!isOnline && (
        <View style={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          right: 0, 
          backgroundColor: '#ff6b81', 
          padding: 8 
        }}>
          <Text style={{ color: '#fff', textAlign: 'center', fontSize: 12 }}>
            Offline Mode - Using Cached Data
          </Text>
        </View>
      )}
    </View>
  );
};

export default App;