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
        onPress: () => {
          logout()
            .then(() => router.replace("/auth/login"))
            .catch((error) => {
              console.error("Error logging out:", error);
              Alert.alert("Error", "Failed to logout. Please try again.");
            });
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
        {/* Profile Info Card */}
        <View className="mx-6 mt-4">
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-4">
              <View className="items-center">
                <View
                  className="w-24 h-24 rounded-full items-center justify-center mb-4 overflow-hidden"
                  style={{
                    backgroundColor: colors.primary,
                    shadowColor: colors.primary,
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 4,
                    elevation: 4,
                  }}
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
                <Text
                  className="text-2xl font-bold"
                  style={{ color: colors.text }}
                >
                  {user?.name}
                </Text>
                <Text
                  className="text-base mt-1"
                  style={{ color: colors.textSecondary }}
                >
                  {user?.email}
                </Text>

                {user?.bio && (
                  <Text
                    className="text-center mt-3 px-4 text-base"
                    style={{ color: colors.textSecondary }}
                  >
                    {user.bio}
                  </Text>
                )}

                <TouchableOpacity
                  className="px-6 py-3 rounded-xl mt-4 w-full"
                  style={{
                    backgroundColor: colors.primary,
                    shadowColor: colors.primary,
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 4,
                    elevation: 4,
                  }}
                  onPress={handleEditProfile}
                >
                  <View className="flex-row items-center justify-center">
                    <Ionicons name="create" size={18} color="white" />
                    <Text className="text-white font-semibold ml-2">
                      Edit Profile
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Stats Card */}
        <View className="mx-6 mt-4">
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-4">
              <View className="flex-row items-center justify-between mb-4">
                <View className="flex-row items-center">
                  <Ionicons
                    name="stats-chart"
                    size={18}
                    color={colors.primary}
                  />
                  <Text
                    className="text-base font-semibold ml-2"
                    style={{ color: colors.text }}
                  >
                    Your Stats
                  </Text>
                </View>
                <TouchableOpacity
                  className="flex-row items-center"
                  onPress={handleViewStats}
                >
                  <Text
                    className="font-semibold mr-1"
                    style={{ color: colors.primary }}
                  >
                    View All
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>

              <View className="flex-row space-x-4">
                <View
                  className="flex-1 py-3 px-2 rounded-xl items-center"
                  style={{
                    backgroundColor: colors.primaryLight + "20",
                    borderWidth: 1,
                    borderColor: colors.primaryLight,
                  }}
                >
                  <View className="items-center">
                    <View
                      className="w-10 h-10 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.primaryLight }}
                    >
                      <Ionicons name="leaf" size={20} color={colors.primary} />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats?.totalPlants || 0}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Total{"\n"}Plants
                    </Text>
                  </View>
                </View>

                <View
                  className="flex-1 py-3 px-2 rounded-xl items-center"
                  style={{
                    backgroundColor: colors.success + "10",
                    borderWidth: 1,
                    borderColor: colors.success + "40",
                  }}
                >
                  <View className="items-center">
                    <View
                      className="w-10 h-10 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.success + "20" }}
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={colors.success}
                      />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats?.healthyPlants || 0}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Healthy
                    </Text>
                  </View>
                </View>

                <View
                  className="flex-1 py-3 px-2 rounded-xl items-center"
                  style={{
                    backgroundColor: colors.warning + "10",
                    borderWidth: 1,
                    borderColor: colors.warning + "40",
                  }}
                >
                  <View className="items-center">
                    <View
                      className="w-10 h-10 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.warning + "20" }}
                    >
                      <Ionicons name="water" size={20} color={colors.warning} />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats?.plantsWatered || 0}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Watered
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Settings Card */}
        <View className="mx-6 mt-4">
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-6">
              <View className="flex-row items-center mb-4">
                <Ionicons name="settings" size={18} color={colors.primary} />
                <Text
                  className="text-base font-semibold ml-2"
                  style={{ color: colors.text }}
                >
                  Settings
                </Text>
              </View>

              <View className="space-y-6">
                <View
                  className="flex-row items-center justify-between py-5 px-4 rounded-xl"
                  style={{ backgroundColor: colors.surfaceSecondary }}
                >
                  <View className="flex-row items-center">
                    <View
                      className="w-10 h-10 rounded-full items-center justify-center"
                      style={{ backgroundColor: colors.primary + "20" }}
                    >
                      <Ionicons
                        name="notifications"
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                    <View className="ml-3">
                      <Text
                        className="text-base font-medium"
                        style={{ color: colors.text }}
                      >
                        Push Notifications
                      </Text>
                      <Text
                        className="text-sm"
                        style={{ color: colors.textSecondary }}
                      >
                        Get alerts for plant care
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={notifications}
                    onValueChange={setNotifications}
                    trackColor={{ false: colors.border, true: colors.primary }}
                    thumbColor="#ffffff"
                  />
                </View>

                <View
                  className="flex-row items-center justify-between py-5 px-4 rounded-xl"
                  style={{ backgroundColor: colors.surfaceSecondary }}
                >
                  <View className="flex-row items-center">
                    <View
                      className="w-10 h-10 rounded-full items-center justify-center"
                      style={{ backgroundColor: colors.primary + "20" }}
                    >
                      <Ionicons name="moon" size={20} color={colors.primary} />
                    </View>
                    <View className="ml-3">
                      <Text
                        className="text-base font-medium"
                        style={{ color: colors.text }}
                      >
                        Dark Mode
                      </Text>
                      <Text
                        className="text-sm"
                        style={{ color: colors.textSecondary }}
                      >
                        Toggle dark theme
                      </Text>
                    </View>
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
          </View>
        </View>

        {/* Support & Info Card */}
        <View className="mx-6 mt-4">
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-6">
              <View className="flex-row items-center mb-4">
                <Ionicons name="help-circle" size={18} color={colors.primary} />
                <Text
                  className="text-base font-semibold ml-2"
                  style={{ color: colors.text }}
                >
                  Support & Info
                </Text>
              </View>

              <View className="space-y-6">
                <TouchableOpacity
                  className="flex-row items-center py-5 px-4 rounded-xl"
                  style={{ backgroundColor: colors.surfaceSecondary }}
                  onPress={handleContactSupport}
                >
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center"
                    style={{ backgroundColor: colors.primary + "20" }}
                  >
                    <Ionicons name="mail" size={20} color={colors.primary} />
                  </View>
                  <View className="flex-1 ml-3">
                    <Text
                      className="text-base font-medium"
                      style={{ color: colors.text }}
                    >
                      Contact Support
                    </Text>
                    <Text
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      Get help with your account
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  className="flex-row items-center py-5 px-4 rounded-xl"
                  style={{ backgroundColor: colors.surfaceSecondary }}
                  onPress={handleAbout}
                >
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center"
                    style={{ backgroundColor: colors.primary + "20" }}
                  >
                    <Ionicons
                      name="information-circle"
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View className="flex-1 ml-3">
                    <Text
                      className="text-base font-medium"
                      style={{ color: colors.text }}
                    >
                      About
                    </Text>
                    <Text
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      Learn about GardenGenius
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  className="flex-row items-center py-5 px-4 rounded-xl"
                  style={{ backgroundColor: colors.surfaceSecondary }}
                  onPress={() => {
                    router.push("/privacy-policy");
                  }}
                >
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center"
                    style={{ backgroundColor: colors.primary + "20" }}
                  >
                    <Ionicons
                      name="shield-checkmark"
                      size={20}
                      color={colors.primary}
                    />
                  </View>
                  <View className="flex-1 ml-3">
                    <Text
                      className="text-base font-medium"
                      style={{ color: colors.text }}
                    >
                      Privacy Policy
                    </Text>
                    <Text
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      View our privacy policy
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Logout Card */}
        <View className="mx-6 mt-4 mb-8">
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-4">
              <TouchableOpacity
                className="flex-row items-center p-4 rounded-xl"
                style={{ backgroundColor: colors.error + "10" }}
                onPress={handleLogout}
              >
                <View
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: colors.error + "20" }}
                >
                  <Ionicons name="log-out" size={20} color={colors.error} />
                </View>
                <View className="flex-1 ml-3">
                  <Text
                    className="text-base font-medium"
                    style={{ color: colors.error }}
                  >
                    Logout
                  </Text>
                  <Text
                    className="text-sm"
                    style={{ color: colors.textSecondary }}
                  >
                    Sign out of your account
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.error}
                />
              </TouchableOpacity>
            </View>
          </View>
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
