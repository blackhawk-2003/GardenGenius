import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../../stores/themeStore";
import { useAuthStore } from "../../stores/authStore";
import api from "../../services/api";
import { LoadingSpinner } from "../../components/LoadingSpinner";

const { width } = Dimensions.get("window");

interface StatsData {
  plants: {
    total: number;
    healthy: number;
    needingCare: number;
    healthPercentage: number;
  };
  tasks: {
    today: {
      watering: number;
      fertilizing: number;
      pruning: number;
      repotting: number;
      total: number;
    };
  };
  identification: {
    total: number;
    recent: number;
  };
  community: {
    posts: number;
    likes: number;
    comments: number;
    eventsAttended: number;
  };
  streak: {
    current: number;
    longest: number;
  };
  categories: Array<{ _id: string; count: number }>;
  monthlyGrowth: Array<{ _id: { year: number; month: number }; count: number }>;
}

export default function StatsScreen() {
  const { colors } = useThemeStore();
  const { user } = useAuthStore();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState("30"); // days

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await api.getStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Error loading stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const StatCard = ({
    title,
    value,
    subtitle,
    icon,
    color,
    onPress,
  }: {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: string;
    color: string;
    onPress?: () => void;
  }) => (
    <TouchableOpacity
      className="flex-1 p-4 rounded-2xl shadow-lg"
      style={{
        backgroundColor: colors.surface,
        shadowColor: color,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 8,
      }}
      onPress={onPress}
      disabled={!onPress}
    >
      <View className="flex-row items-center justify-between mb-2">
        <View
          className="w-10 h-10 rounded-full items-center justify-center"
          style={{ backgroundColor: color + "20" }}
        >
          <Ionicons name={icon as any} size={20} color={color} />
        </View>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.textSecondary}
        />
      </View>
      <Text className="text-2xl font-bold mb-1" style={{ color: colors.text }}>
        {value}
      </Text>
      <Text
        className="text-sm font-medium"
        style={{ color: colors.textSecondary }}
      >
        {title}
      </Text>
      {subtitle && (
        <Text className="text-xs mt-1" style={{ color: colors.textSecondary }}>
          {subtitle}
        </Text>
      )}
    </TouchableOpacity>
  );

  const ProgressBar = ({
    value,
    max,
    color,
    height = 8,
  }: {
    value: number;
    max: number;
    color: string;
    height?: number;
  }) => {
    const percentage = max > 0 ? (value / max) * 100 : 0;
    return (
      <View
        className="rounded-full overflow-hidden"
        style={{
          backgroundColor: colors.border,
          height,
        }}
      >
        <View
          className="h-full rounded-full"
          style={{
            backgroundColor: color,
            width: `${Math.min(percentage, 100)}%`,
          }}
        />
      </View>
    );
  };

  const CategoryCard = ({
    category,
    count,
    total,
  }: {
    category: string;
    count: number;
    total: number;
  }) => {
    const percentage = total > 0 ? (count / total) * 100 : 0;
    const categoryInfo = {
      Indoor: {
        color: colors.primary,
        icon: "home",
        description: "Plants thriving in indoor environments",
        careLevel: "Easy to moderate",
      },
      Outdoor: {
        color: colors.success,
        icon: "sunny",
        description: "Plants growing in outdoor gardens",
        careLevel: "Moderate",
      },
      Succulent: {
        color: colors.warning,
        icon: "water",
        description: "Drought-resistant desert plants",
        careLevel: "Easy",
      },
      Herb: {
        color: colors.info,
        icon: "leaf",
        description: "Culinary and medicinal plants",
        careLevel: "Easy to moderate",
      },
      Flower: {
        color: colors.error,
        icon: "flower",
        description: "Ornamental flowering plants",
        careLevel: "Moderate to high",
      },
      Tree: {
        color: colors.secondary,
        icon: "expand",
        description: "Large woody perennial plants",
        careLevel: "Moderate to high",
      },
    };

    const info = categoryInfo[category as keyof typeof categoryInfo] || {
      color: colors.primary,
      icon: "leaf",
      description: "Other plant types",
      careLevel: "Varies",
    };

    return (
      <View
        className="p-4 rounded-xl mb-3"
        style={{ backgroundColor: colors.surfaceSecondary }}
      >
        <View className="flex-row items-start mb-3">
          <View
            className="w-10 h-10 rounded-full items-center justify-center mr-3"
            style={{ backgroundColor: info.color + "20" }}
          >
            <Ionicons name={info.icon as any} size={20} color={info.color} />
          </View>
          <View className="flex-1">
            <View className="flex-row items-center justify-between">
              <Text
                className="text-base font-semibold"
                style={{ color: colors.text }}
              >
                {category}
              </Text>
              <View
                className="px-3 py-1 rounded-full"
                style={{ backgroundColor: info.color + "20" }}
              >
                <Text
                  className="text-sm font-medium"
                  style={{ color: info.color }}
                >
                  {count} plants
                </Text>
              </View>
            </View>
            <Text
              className="text-sm mt-1"
              style={{ color: colors.textSecondary }}
            >
              {info.description}
            </Text>
          </View>
        </View>
        <View className="space-y-2">
          <View className="flex-row justify-between items-center">
            <Text className="text-xs" style={{ color: colors.textSecondary }}>
              Care Level: {info.careLevel}
            </Text>
            <Text className="text-xs" style={{ color: info.color }}>
              {percentage.toFixed(1)}% of collection
            </Text>
          </View>
          <ProgressBar
            value={count}
            max={total}
            color={info.color}
            height={6}
          />
        </View>
      </View>
    );
  };

  if (loading) {
    return <LoadingSpinner message="Loading your stats..." />;
  }

  if (!stats) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: colors.background }}
      >
        <Text style={{ color: colors.text }}>Failed to load stats</Text>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      {/* Header */}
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
                <Ionicons name="analytics" size={20} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text
                  className="text-base font-semibold"
                  style={{ color: colors.text }}
                >
                  Your Stats
                </Text>
                <Text
                  className="text-xs mt-0.5"
                  style={{ color: colors.textSecondary }}
                >
                  Track your gardening progress
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onRefresh}>
              <Ionicons name="refresh" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View className="pt-2 space-y-4">
          {/* Plant Health Card */}
          <View className="mx-4">
            <View
              className="rounded-2xl shadow-sm border overflow-hidden"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
              }}
            >
              <View className="px-4 py-4">
                <View className="flex-row items-center mb-4">
                  <Ionicons name="leaf" size={18} color={colors.primary} />
                  <Text
                    className="text-base font-semibold ml-2"
                    style={{ color: colors.text }}
                  >
                    Plant Health
                  </Text>
                </View>

                <View className="flex-row space-x-4 mb-6">
                  <View className="flex-1 items-center">
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.primaryLight }}
                    >
                      <Ionicons name="leaf" size={24} color={colors.primary} />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats.plants.total}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Total{"\n"}Plants
                    </Text>
                  </View>

                  <View className="flex-1 items-center">
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.success + "20" }}
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color={colors.success}
                      />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats.plants.healthy}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Healthy{"\n"}Plants
                    </Text>
                  </View>

                  <View className="flex-1 items-center">
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.warning + "20" }}
                    >
                      <Ionicons
                        name="alert-circle"
                        size={24}
                        color={colors.warning}
                      />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats.plants.needingCare}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Need{"\n"}Care
                    </Text>
                  </View>
                </View>

                <View className="space-y-3">
                  <View className="flex-row items-center justify-between">
                    <Text style={{ color: colors.textSecondary }}>
                      Overall Health
                    </Text>
                    <Text
                      className="font-bold"
                      style={{ color: colors.success }}
                    >
                      {stats.plants.healthPercentage}%
                    </Text>
                  </View>
                  <ProgressBar
                    value={stats.plants.healthy}
                    max={stats.plants.total}
                    color={colors.success}
                    height={8}
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Streak Card */}
          <View className="mx-4 mt-4">
            <View
              className="rounded-2xl shadow-sm border overflow-hidden"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
              }}
            >
              <View className="px-4 py-4">
                <View className="flex-row items-center mb-4">
                  <Ionicons name="flame" size={18} color={colors.error} />
                  <Text
                    className="text-base font-semibold ml-2"
                    style={{ color: colors.text }}
                  >
                    Activity Streak
                  </Text>
                </View>

                <View className="flex-row space-x-4">
                  <View className="flex-1 items-center">
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.error + "20" }}
                    >
                      <Ionicons name="flame" size={24} color={colors.error} />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats.streak.current}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Current{"\n"}Streak
                    </Text>
                  </View>

                  <View className="flex-1 items-center">
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.primary + "20" }}
                    >
                      <Ionicons
                        name="trophy"
                        size={24}
                        color={colors.primary}
                      />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats.streak.longest}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Longest{"\n"}Streak
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Today's Tasks Card */}
          <View className="mx-4 mt-4">
            <View
              className="rounded-2xl shadow-sm border overflow-hidden"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
              }}
            >
              <View className="px-4 py-4">
                <View className="flex-row items-center mb-4">
                  <Ionicons name="calendar" size={18} color={colors.primary} />
                  <Text
                    className="text-base font-semibold ml-2"
                    style={{ color: colors.text }}
                  >
                    Today's Tasks
                  </Text>
                </View>

                <View className="flex-row space-x-4 mb-6">
                  <View className="flex-1 items-center">
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.primary + "20" }}
                    >
                      <Ionicons name="water" size={24} color={colors.primary} />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats.tasks.today.watering}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Watering{"\n"}Tasks
                    </Text>
                  </View>

                  <View className="flex-1 items-center">
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.warning + "20" }}
                    >
                      <Ionicons
                        name="nutrition"
                        size={24}
                        color={colors.warning}
                      />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats.tasks.today.fertilizing}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Fertilizing{"\n"}Tasks
                    </Text>
                  </View>

                  <View className="flex-1 items-center">
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.success + "20" }}
                    >
                      <Ionicons name="cut" size={24} color={colors.success} />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats.tasks.today.pruning}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Pruning{"\n"}Tasks
                    </Text>
                  </View>
                </View>

                <View
                  className="flex-row items-center p-3 rounded-xl"
                  style={{ backgroundColor: colors.surfaceSecondary }}
                >
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: colors.info + "20" }}
                  >
                    <Ionicons
                      name="swap-horizontal"
                      size={20}
                      color={colors.info}
                    />
                  </View>
                  <View className="flex-1">
                    <Text
                      className="text-base font-medium"
                      style={{ color: colors.text }}
                    >
                      Repotting Tasks
                    </Text>
                    <Text
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      {stats.tasks.today.repotting} plants need repotting
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Activity Card */}
          <View className="mx-4 mt-4">
            <View
              className="rounded-2xl shadow-sm border overflow-hidden"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
              }}
            >
              <View className="px-4 py-4">
                <View className="flex-row items-center mb-4">
                  <Ionicons name="people" size={18} color={colors.primary} />
                  <Text
                    className="text-base font-semibold ml-2"
                    style={{ color: colors.text }}
                  >
                    Your Activity
                  </Text>
                </View>

                <View className="flex-row space-x-4 mb-6">
                  <View className="flex-1 items-center">
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.primary + "20" }}
                    >
                      <Ionicons
                        name="chatbubbles"
                        size={24}
                        color={colors.primary}
                      />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats.community.posts}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Posts{"\n"}Created
                    </Text>
                  </View>

                  <View className="flex-1 items-center">
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.success + "20" }}
                    >
                      <Ionicons name="heart" size={24} color={colors.success} />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats.community.likes}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Likes{"\n"}Received
                    </Text>
                  </View>

                  <View className="flex-1 items-center">
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mb-2"
                      style={{ backgroundColor: colors.warning + "20" }}
                    >
                      <Ionicons
                        name="chatbox"
                        size={24}
                        color={colors.warning}
                      />
                    </View>
                    <Text
                      className="text-xl font-bold mb-1"
                      style={{ color: colors.text }}
                    >
                      {stats.community.comments}
                    </Text>
                    <Text
                      className="text-xs text-center"
                      style={{ color: colors.textSecondary }}
                    >
                      Comments{"\n"}Made
                    </Text>
                  </View>
                </View>

                <View className="space-y-3">
                  <View
                    className="flex-row items-center p-3 rounded-xl"
                    style={{ backgroundColor: colors.surfaceSecondary }}
                  >
                    <View
                      className="w-10 h-10 rounded-full items-center justify-center mr-3"
                      style={{ backgroundColor: colors.primary + "20" }}
                    >
                      <Ionicons name="scan" size={20} color={colors.primary} />
                    </View>
                    <View className="flex-1">
                      <Text
                        className="text-base font-medium"
                        style={{ color: colors.text }}
                      >
                        Plant Identification
                      </Text>
                      <Text
                        className="text-sm"
                        style={{ color: colors.textSecondary }}
                      >
                        {stats.identification.total} plants identified (
                        {stats.identification.recent} this month)
                      </Text>
                    </View>
                  </View>

                  <View
                    className="flex-row items-center p-3 rounded-xl"
                    style={{ backgroundColor: colors.surfaceSecondary }}
                  >
                    <View
                      className="w-10 h-10 rounded-full items-center justify-center mr-3"
                      style={{ backgroundColor: colors.success + "20" }}
                    >
                      <Ionicons
                        name="calendar"
                        size={20}
                        color={colors.success}
                      />
                    </View>
                    <View className="flex-1">
                      <Text
                        className="text-base font-medium"
                        style={{ color: colors.text }}
                      >
                        Events Attended
                      </Text>
                      <Text
                        className="text-sm"
                        style={{ color: colors.textSecondary }}
                      >
                        {stats.community.eventsAttended} community events joined
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Plant Categories Card */}
          {stats.categories.length > 0 && (
            <View className="mx-4 mt-4">
              <View
                className="rounded-2xl shadow-sm border overflow-hidden"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }}
              >
                <View className="px-4 py-4">
                  <View className="flex-row items-center mb-4">
                    <Ionicons name="grid" size={18} color={colors.primary} />
                    <Text
                      className="text-base font-semibold ml-2"
                      style={{ color: colors.text }}
                    >
                      Plant Categories
                    </Text>
                  </View>

                  {/* Summary Section */}
                  <View className="flex-row space-x-4 mb-6">
                    <View className="flex-1 items-center">
                      <View
                        className="w-12 h-12 rounded-full items-center justify-center mb-2"
                        style={{ backgroundColor: colors.primary + "20" }}
                      >
                        <Ionicons
                          name="home"
                          size={24}
                          color={colors.primary}
                        />
                      </View>
                      <Text
                        className="text-xl font-bold mb-1"
                        style={{ color: colors.text }}
                      >
                        {stats.categories.find((c) => c._id === "Indoor")
                          ?.count || 0}
                      </Text>
                      <Text
                        className="text-xs text-center"
                        style={{ color: colors.textSecondary }}
                      >
                        Indoor{"\n"}Plants
                      </Text>
                    </View>

                    <View className="flex-1 items-center">
                      <View
                        className="w-12 h-12 rounded-full items-center justify-center mb-2"
                        style={{ backgroundColor: colors.success + "20" }}
                      >
                        <Ionicons
                          name="sunny"
                          size={24}
                          color={colors.success}
                        />
                      </View>
                      <Text
                        className="text-xl font-bold mb-1"
                        style={{ color: colors.text }}
                      >
                        {stats.categories.find((c) => c._id === "Outdoor")
                          ?.count || 0}
                      </Text>
                      <Text
                        className="text-xs text-center"
                        style={{ color: colors.textSecondary }}
                      >
                        Outdoor{"\n"}Plants
                      </Text>
                    </View>

                    <View className="flex-1 items-center">
                      <View
                        className="w-12 h-12 rounded-full items-center justify-center mb-2"
                        style={{ backgroundColor: colors.warning + "20" }}
                      >
                        <Ionicons
                          name="water"
                          size={24}
                          color={colors.warning}
                        />
                      </View>
                      <Text
                        className="text-xl font-bold mb-1"
                        style={{ color: colors.text }}
                      >
                        {stats.categories.find((c) => c._id === "Succulent")
                          ?.count || 0}
                      </Text>
                      <Text
                        className="text-xs text-center"
                        style={{ color: colors.textSecondary }}
                      >
                        Succulent{"\n"}Plants
                      </Text>
                    </View>
                  </View>

                  <Text
                    className="text-sm font-medium mb-4"
                    style={{ color: colors.textSecondary }}
                  >
                    Detailed Breakdown
                  </Text>

                  <View className="space-y-3">
                    {stats.categories.map((category) => (
                      <CategoryCard
                        key={category._id}
                        category={category._id}
                        count={category.count}
                        total={stats.plants.total}
                      />
                    ))}
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Monthly Growth Card */}
          {stats.monthlyGrowth.length > 0 && (
            <View className="mx-4 mt-4 mb-6">
              <View
                className="rounded-2xl shadow-sm border overflow-hidden"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }}
              >
                <View className="px-4 py-4">
                  <View className="flex-row items-center mb-4">
                    <Ionicons
                      name="trending-up"
                      size={18}
                      color={colors.primary}
                    />
                    <Text
                      className="text-base font-semibold ml-2"
                      style={{ color: colors.text }}
                    >
                      Collection Growth
                    </Text>
                  </View>

                  <View className="space-y-3">
                    {stats.monthlyGrowth.map((month, index) => {
                      const monthName = new Date(
                        month._id.year,
                        month._id.month - 1
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        year: "numeric",
                      });
                      const maxCount = Math.max(
                        ...stats.monthlyGrowth.map((m) => m.count)
                      );

                      return (
                        <View
                          key={index}
                          className="p-3 rounded-xl"
                          style={{ backgroundColor: colors.surfaceSecondary }}
                        >
                          <View className="flex-row items-center justify-between mb-2">
                            <Text
                              className="text-sm font-medium"
                              style={{ color: colors.text }}
                            >
                              {monthName}
                            </Text>
                            <Text
                              className="text-sm font-bold"
                              style={{ color: colors.primary }}
                            >
                              {month.count} plants
                            </Text>
                          </View>
                          <ProgressBar
                            value={month.count}
                            max={maxCount}
                            color={colors.primary}
                            height={6}
                          />
                        </View>
                      );
                    })}
                  </View>
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
