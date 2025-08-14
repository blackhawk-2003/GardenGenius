import { Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, Text, ActivityIndicator } from "react-native";
import { useEffect, useRef } from "react";
import { useAuthStore } from "../stores/authStore";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "../components/ThemeProvider";
import "./globals.css";

function LoadingScreen() {
  return (
    <View className="flex-1 justify-center items-center bg-gray-50">
      <ActivityIndicator size="large" color="#22c55e" />
      <Text className="text-gray-600 mt-4">Loading...</Text>
    </View>
  );
}

export default function RootLayout() {
  const {
    user,
    loading,
    isInitialized,
    isAuthLoading,
    token,
    hydrated,
    initialize,
  } = useAuthStore();
  const hasInitialized = useRef(false);
  const hasRedirected = useRef(false);

  // Initialize auth only once per app session
  useEffect(() => {
    if (!hasInitialized.current && !isInitialized) {
      hasInitialized.current = true;

      // Add a fallback timeout to prevent infinite loading
      const timeoutId = setTimeout(() => {
        console.log("RootLayout: Initialization timeout, forcing completion");
        const store = useAuthStore.getState();
        store.setLoading(false);
        store.setUser(null);
        store.setToken(null);
      }, 10000); // 10 second timeout

      initialize().finally(() => {
        clearTimeout(timeoutId);
      });
    }
  }, []); // Empty dependency array - only run once

  // Handle navigation in useEffect instead of inline
  useEffect(() => {
    console.log("RootLayout: Auth state check", {
      hydrated,
      isInitialized,
      isAuthLoading,
      user: !!user,
      hasRedirected: hasRedirected.current,
    });

    // Only redirect to login if no user and not already redirected
    if (
      hydrated &&
      isInitialized &&
      !isAuthLoading &&
      !user &&
      !hasRedirected.current
    ) {
      hasRedirected.current = true;
      console.log("RootLayout: Redirecting to login");
      router.push("/auth/login");
    }
  }, [hydrated, isInitialized, isAuthLoading, user]);

  // Show loading screen while not hydrated or auth is loading
  if (!hydrated || isAuthLoading) {
    console.log(
      "RootLayout: Showing loading screen - not hydrated or auth loading"
    );
    return <LoadingScreen />;
  }

  // If still initializing, show loading
  if (!isInitialized) {
    console.log("RootLayout: Showing loading screen - not initialized");
    return <LoadingScreen />;
  }

  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          {/* Authentication screens - no tabs */}
          <Stack.Screen
            name="auth"
            options={{
              headerShown: false,
            }}
          />

          {/* Main app screens - will be handled by tabs layout */}
          <Stack.Screen
            name="(tabs)"
            options={{
              headerShown: false,
            }}
          />

          {/* Plant details screen */}
          <Stack.Screen
            name="plant"
            options={{
              headerShown: false,
            }}
          />

          {/* Tasks screen */}
          <Stack.Screen
            name="tasks"
            options={{
              headerShown: false,
            }}
          />
        </Stack>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
