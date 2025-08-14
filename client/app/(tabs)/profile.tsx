import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { EditProfileModal } from "../../components/EditProfileModal";
import { useAuthStore } from "../../stores/authStore";
import { useThemeStore } from "../../stores/themeStore";
import api from "../../services/api";
import { router } from "expo-router";

interface UserStats {
  totalPlants: number;
  healthyPlants: number;
  plantsWatered: number;
  daysStreak: number;
}

export default function ProfileScreen() {
  const { user, logout, updateUser } = useAuthStore();
  const { isDarkMode, toggleTheme, colors } = useThemeStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [notifications, setNotifications] = useState(true);
  const [editProfileModalVisible, setEditProfileModalVisible] = useState(false);

  useEffect(() => {
    // Only load data if user is authenticated
    if (user) {
      loadUserData();
    } else {
      setLoading(false);
    }
  }, []); // Empty dependency array - only run once on mount

  const loadUserData = async () => {
    try {
      setLoading(true);
      const [userResponse, statsResponse] = await Promise.all([
        api.getCurrentUser(),
        api.getStats(),
      ]);

      if (userResponse.success) {
        // Only update user data if it's different to prevent infinite loop
        const currentUser = user;
        const newUserData = userResponse.data;

        // Check if user data has actually changed
        const hasChanged =
          !currentUser ||
          currentUser.avatar !== newUserData.avatar ||
          currentUser.bio !== newUserData.bio ||
          currentUser.name !== newUserData.name;

        if (hasChanged) {
          updateUser(newUserData);
        }
      }

      if (statsResponse.success) {
        // Update stats from the dedicated stats API
        setStats({
          totalPlants: statsResponse.data.plants.total,
          healthyPlants: statsResponse.data.plants.healthy,
          plantsWatered: statsResponse.data.plants.total, // This will be updated when we have watering stats
          daysStreak: statsResponse.data.streak.current,
        });
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
            router.replace("/auth/login");
          } catch (error) {
            console.error("Error logging out:", error);
            Alert.alert("Error", "Failed to logout. Please try again.");
          }
        },
      },
    ]);
  };

  const handleEditProfile = () => {
    setEditProfileModalVisible(true);
  };

  const handleProfileUpdated = () => {
    setEditProfileModalVisible(false);
    // Force refresh user data from server to get updated avatar and bio
    loadUserData();
  };

  const handleViewStats = () => {
    // Navigate to detailed stats screen
    router.push("/(tabs)/stats");
  };

  const handleContactSupport = () => {
    Alert.alert("Contact Support", "Email us at support@gardengenius.com");
  };

  const handleAbout = () => {
    Alert.alert(
      "About GardenGenius",
      "GardenGenius v1.0.0\n\nYour AI-powered smart gardening companion. Track your plants, get care reminders, and connect with the gardening community.",
      [{ text: "OK" }]
    );
  };

  if (loading) {
    return <LoadingSpinner message="Loading profile..." />;
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      {/* Header with proper status bar handling */}
      <View
        style={{
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
          paddingTop: 50,
        }}
        className="border-b"
      >
        <View className="px-4 py-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <View
                className="w-8 h-8 rounded-full items-center justify-center mr-3"
                style={{ backgroundColor: colors.primaryLight }}
              >
                <Image
                  source={require("../../assets/images/logo.png")}
                  className="w-5 h-5"
                  resizeMode="contain"
                />
              </View>
              <View className="flex-1">
                <Text
                  className="text-base font-semibold"
                  style={{ color: colors.text }}
                >
                  Profile
                </Text>
                <Text
                  className="text-xs mt-0.5"
                  style={{ color: colors.textSecondary }}
                >
                  Manage your account
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1">
        {/* Profile Info */}
        <View
          className="p-6 border-b"
          style={{
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
          }}
        >
          <View className="items-center">
            <View
              className="w-24 h-24 rounded-full items-center justify-center mb-4 overflow-hidden"
              style={{ backgroundColor: colors.primary }}
            >
              {user?.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <Text className="text-white font-bold text-3xl">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </Text>
              )}
            </View>
            <Text className="text-2xl font-bold" style={{ color: colors.text }}>
              {user?.name}
            </Text>
            <Text style={{ color: colors.textSecondary }}>{user?.email}</Text>

            {user?.bio && (
              <Text
                className="text-center mt-2 px-4"
                style={{ color: colors.textSecondary }}
              >
                {user.bio}
              </Text>
            )}

            <TouchableOpacity
              className="px-6 py-2 rounded-lg mt-4"
              style={{ backgroundColor: colors.primary }}
              onPress={handleEditProfile}
            >
              <Text className="text-white font-semibold">Edit Profile</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats */}
        <View
          className="p-4 border-b"
          style={{
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
          }}
        >
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-bold" style={{ color: colors.text }}>
              Your Stats
            </Text>
            <TouchableOpacity onPress={handleViewStats}>
              <Text className="font-semibold" style={{ color: colors.primary }}>
                View All
              </Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row space-x-4">
            <View
              className="flex-1 p-4 rounded-lg items-center"
              style={{ backgroundColor: colors.primaryLight }}
            >
              <Ionicons name="leaf" size={24} color={colors.primary} />
              <Text
                className="text-2xl font-bold mt-1"
                style={{ color: colors.text }}
              >
                {stats?.totalPlants || 0}
              </Text>
              <Text className="text-sm" style={{ color: colors.textSecondary }}>
                Total Plants
              </Text>
            </View>

            <View
              className="flex-1 p-4 rounded-lg items-center"
              style={{ backgroundColor: colors.surfaceSecondary }}
            >
              <Ionicons
                name="checkmark-circle"
                size={24}
                color={colors.success}
              />
              <Text
                className="text-2xl font-bold mt-1"
                style={{ color: colors.text }}
              >
                {stats?.healthyPlants || 0}
              </Text>
              <Text className="text-sm" style={{ color: colors.textSecondary }}>
                Healthy
              </Text>
            </View>

            <View
              className="flex-1 p-4 rounded-lg items-center"
              style={{ backgroundColor: colors.surfaceSecondary }}
            >
              <Ionicons name="water" size={24} color={colors.warning} />
              <Text
                className="text-2xl font-bold mt-1"
                style={{ color: colors.text }}
              >
                {stats?.plantsWatered || 0}
              </Text>
              <Text className="text-sm" style={{ color: colors.textSecondary }}>
                Watered
              </Text>
            </View>
          </View>
        </View>

        {/* Settings */}
        <View className="mt-4" style={{ backgroundColor: colors.surface }}>
          <Text
            className="text-lg font-bold p-4 border-b"
            style={{
              color: colors.text,
              borderBottomColor: colors.border,
            }}
          >
            Settings
          </Text>

          <View className="p-4">
            <View
              className="flex-row items-center justify-between py-3 border-b"
              style={{ borderBottomColor: colors.borderLight }}
            >
              <View className="flex-row items-center">
                <Ionicons
                  name="notifications"
                  size={20}
                  color={colors.textSecondary}
                />
                <Text className="ml-3" style={{ color: colors.text }}>
                  Push Notifications
                </Text>
              </View>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#ffffff"
              />
            </View>

            <View
              className="flex-row items-center justify-between py-3 border-b"
              style={{ borderBottomColor: colors.borderLight }}
            >
              <View className="flex-row items-center">
                <Ionicons name="moon" size={20} color={colors.textSecondary} />
                <Text className="ml-3" style={{ color: colors.text }}>
                  Dark Mode
                </Text>
              </View>
              <Switch
                value={isDarkMode}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#ffffff"
              />
            </View>
          </View>
        </View>

        {/* Support & Info */}
        <View className="mt-4" style={{ backgroundColor: colors.surface }}>
          <Text
            className="text-lg font-bold p-4 border-b"
            style={{
              color: colors.text,
              borderBottomColor: colors.border,
            }}
          >
            Support & Info
          </Text>

          <View className="p-4">
            <TouchableOpacity
              className="flex-row items-center py-3 border-b"
              style={{ borderBottomColor: colors.borderLight }}
              onPress={handleContactSupport}
            >
              <Ionicons
                name="help-circle"
                size={20}
                color={colors.textSecondary}
              />
              <Text className="ml-3" style={{ color: colors.text }}>
                Contact Support
              </Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={colors.textSecondary}
                className="ml-auto"
              />
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center py-3 border-b"
              style={{ borderBottomColor: colors.borderLight }}
              onPress={handleAbout}
            >
              <Ionicons
                name="information-circle"
                size={20}
                color={colors.textSecondary}
              />
              <Text className="ml-3" style={{ color: colors.text }}>
                About
              </Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={colors.textSecondary}
                className="ml-auto"
              />
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center py-3"
              onPress={() => {
                router.push("/privacy-policy");
              }}
            >
              <Ionicons
                name="shield-checkmark"
                size={20}
                color={colors.textSecondary}
              />
              <Text className="ml-3" style={{ color: colors.text }}>
                Privacy Policy
              </Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={colors.textSecondary}
                className="ml-auto"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout */}
        <View className="p-4">
          <TouchableOpacity
            className="p-4 rounded-lg"
            style={{ backgroundColor: colors.error }}
            onPress={handleLogout}
          >
            <Text className="text-white text-center font-semibold text-lg">
              Logout
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <EditProfileModal
        visible={editProfileModalVisible}
        onClose={() => setEditProfileModalVisible(false)}
        onProfileUpdated={handleProfileUpdated}
      />
    </View>
  );
}
