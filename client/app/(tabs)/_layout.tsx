import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useEffect } from "react";
import { useAuthStore } from "../../stores/authStore";
import { router } from "expo-router";
import { View, Text, ActivityIndicator } from "react-native";

function LoadingScreen() {
  return (
    <View className="flex-1 justify-center items-center bg-gray-50">
      <ActivityIndicator size="large" color="#22c55e" />
      <Text className="text-gray-600 mt-4">Loading...</Text>
    </View>
  );
}

export default function TabLayout() {
  const { user, isInitialized, isAuthLoading, hydrated } = useAuthStore();

  // Protect tabs from unauthorized access
  useEffect(() => {
    if (hydrated && isInitialized && !isAuthLoading && !user) {
      console.log("TabLayout: User not authenticated, redirecting to login");
      router.replace("/auth/login");
    }
  }, [hydrated, isInitialized, isAuthLoading, user]);

  // Show loading while checking authentication
  if (!hydrated || isAuthLoading || !isInitialized) {
    return <LoadingScreen />;
  }

  // If user is not authenticated, show loading (redirect will happen via useEffect)
  if (!user) {
    return <LoadingScreen />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#22c55e",
        tabBarInactiveTintColor: "#6b7280",
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopWidth: 1,
          borderTopColor: "#e5e7eb",
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerShown: false, // Hide the default headers
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="garden"
        options={{
          title: "Garden",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="leaf" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="identify"
        options={{
          title: "Identify",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="camera" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: "Community",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: "Stats",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="analytics" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
