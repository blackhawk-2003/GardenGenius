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
    onPress 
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
      <Text
        className="text-2xl font-bold mb-1"
        style={{ color: colors.text }}
      >
        {value}
      </Text>
      <Text
        className="text-sm font-medium"
        style={{ color: colors.textSecondary }}
      >
        {title}
      </Text>
      {subtitle && (
        <Text
          className="text-xs mt-1"
          style={{ color: colors.textSecondary }}
        >
          {subtitle}
        </Text>
      )}
    </TouchableOpacity>
  );

  const ProgressBar = ({ 
    value, 
    max, 
    color, 
    height = 8 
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
    total 
  }: {
    category: string;
    count: number;
    total: number;
  }) => {
    const percentage = total > 0 ? (count / total) * 100 : 0;
    const categoryColors = {
      "Indoor": colors.primary,
      "Outdoor": colors.success,
      "Succulent": colors.warning,
      "Herb": colors.info,
      "Flower": colors.error,
      "Tree": colors.secondary,
    };
    const color = categoryColors[category as keyof typeof categoryColors] || colors.primary;

    return (
      <View
        className="p-4 rounded-xl mb-3"
        style={{ backgroundColor: colors.surface }}
      >
        <View className="flex-row items-center justify-between mb-2">
          <Text
            className="text-lg font-semibold"
            style={{ color: colors.text }}
          >
            {category}
          </Text>
          <Text
            className="text-lg font-bold"
            style={{ color }}
          >
            {count}
          </Text>
        </View>
        <ProgressBar value={count} max={total} color={color} />
        <Text
          className="text-xs mt-1"
          style={{ color: colors.textSecondary }}
        >
          {percentage.toFixed(1)}% of your collection
        </Text>
      </View>
    );
  };

  if (loading) {
    return <LoadingSpinner message="Loading your stats..." />;
  }

  if (!stats) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.background }}>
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
        <View className="p-4 space-y-6">
          {/* Overview Cards */}
          <View>
            <Text
              className="text-xl font-bold mb-4"
              style={{ color: colors.text }}
            >
              Overview
            </Text>
            <View className="flex-row space-x-3">
              <StatCard
                title="Total Plants"
                value={stats.plants.total}
                icon="leaf"
                color={colors.primary}
              />
              <StatCard
                title="Healthy"
                value={`${stats.plants.healthPercentage}%`}
                subtitle={`${stats.plants.healthy} plants`}
                icon="checkmark-circle"
                color={colors.success}
              />
            </View>
            <View className="flex-row space-x-3 mt-3">
              <StatCard
                title="Today's Tasks"
                value={stats.tasks.today.total}
                subtitle="Care activities"
                icon="calendar"
                color={colors.warning}
              />
              <StatCard
                title="Current Streak"
                value={stats.streak.current}
                subtitle="days"
                icon="flame"
                color={colors.error}
              />
            </View>
          </View>

          {/* Plant Health Progress */}
          <View
            className="p-4 rounded-2xl"
            style={{ backgroundColor: colors.surface }}
          >
            <Text
              className="text-lg font-bold mb-3"
              style={{ color: colors.text }}
            >
              Plant Health
            </Text>
            <View className="space-y-3">
              <View className="flex-row items-center justify-between">
                <Text style={{ color: colors.textSecondary }}>Health Score</Text>
                <Text
                  className="font-bold"
                  style={{ color: colors.primary }}
                >
                  {stats.plants.healthPercentage}%
                </Text>
              </View>
              <ProgressBar
                value={stats.plants.healthy}
                max={stats.plants.total}
                color={colors.success}
                height={12}
              />
              <View className="flex-row justify-between">
                <Text
                  className="text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  {stats.plants.healthy} healthy
                </Text>
                <Text
                  className="text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  {stats.plants.needingCare} need care
                </Text>
              </View>
            </View>
          </View>

          {/* Today's Tasks Breakdown */}
          <View
            className="p-4 rounded-2xl"
            style={{ backgroundColor: colors.surface }}
          >
            <Text
              className="text-lg font-bold mb-3"
              style={{ color: colors.text }}
            >
              Today's Tasks
            </Text>
            <View className="space-y-3">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <Ionicons name="water" size={16} color={colors.primary} />
                  <Text className="ml-2" style={{ color: colors.text }}>
                    Watering
                  </Text>
                </View>
                <Text
                  className="font-bold"
                  style={{ color: colors.primary }}
                >
                  {stats.tasks.today.watering}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <Ionicons name="nutrition" size={16} color={colors.warning} />
                  <Text className="ml-2" style={{ color: colors.text }}>
                    Fertilizing
                  </Text>
                </View>
                <Text
                  className="font-bold"
                  style={{ color: colors.warning }}
                >
                  {stats.tasks.today.fertilizing}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <Ionicons name="cut" size={16} color={colors.success} />
                  <Text className="ml-2" style={{ color: colors.text }}>
                    Pruning
                  </Text>
                </View>
                <Text
                  className="font-bold"
                  style={{ color: colors.success }}
                >
                  {stats.tasks.today.pruning}
                </Text>
              </View>
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <Ionicons name="swap-horizontal" size={16} color={colors.info} />
                  <Text className="ml-2" style={{ color: colors.text }}>
                    Repotting
                  </Text>
                </View>
                <Text
                  className="font-bold"
                  style={{ color: colors.info }}
                >
                  {stats.tasks.today.repotting}
                </Text>
              </View>
            </View>
          </View>

          {/* Community Engagement */}
          <View
            className="p-4 rounded-2xl"
            style={{ backgroundColor: colors.surface }}
          >
            <Text
              className="text-lg font-bold mb-3"
              style={{ color: colors.text }}
            >
              Community Engagement
            </Text>
            <View className="flex-row space-x-4">
              <View className="flex-1 items-center">
                <Text
                  className="text-2xl font-bold"
                  style={{ color: colors.primary }}
                >
                  {stats.community.posts}
                </Text>
                <Text
                  className="text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  Posts
                </Text>
              </View>
              <View className="flex-1 items-center">
                <Text
                  className="text-2xl font-bold"
                  style={{ color: colors.success }}
                >
                  {stats.community.likes}
                </Text>
                <Text
                  className="text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  Likes
                </Text>
              </View>
              <View className="flex-1 items-center">
                <Text
                  className="text-2xl font-bold"
                  style={{ color: colors.warning }}
                >
                  {stats.community.comments}
                </Text>
                <Text
                  className="text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  Comments
                </Text>
              </View>
            </View>
          </View>

          {/* Plant Categories */}
          {stats.categories.length > 0 && (
            <View
              className="p-4 rounded-2xl"
              style={{ backgroundColor: colors.surface }}
            >
              <Text
                className="text-lg font-bold mb-3"
                style={{ color: colors.text }}
              >
                Plant Categories
              </Text>
              {stats.categories.map((category) => (
                <CategoryCard
                  key={category._id}
                  category={category._id}
                  count={category.count}
                  total={stats.plants.total}
                />
              ))}
            </View>
          )}

          {/* Identification Stats */}
          <View
            className="p-4 rounded-2xl"
            style={{ backgroundColor: colors.surface }}
          >
            <Text
              className="text-lg font-bold mb-3"
              style={{ color: colors.text }}
            >
              Plant Identification
            </Text>
            <View className="flex-row space-x-4">
              <View className="flex-1 items-center">
                <Text
                  className="text-2xl font-bold"
                  style={{ color: colors.primary }}
                >
                  {stats.identification.total}
                </Text>
                <Text
                  className="text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  Total Identified
                </Text>
              </View>
              <View className="flex-1 items-center">
                <Text
                  className="text-2xl font-bold"
                  style={{ color: colors.success }}
                >
                  {stats.identification.recent}
                </Text>
                <Text
                  className="text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  This Month
                </Text>
              </View>
            </View>
          </View>

          {/* Monthly Growth Chart */}
          {stats.monthlyGrowth.length > 0 && (
            <View
              className="p-4 rounded-2xl"
              style={{ backgroundColor: colors.surface }}
            >
              <Text
                className="text-lg font-bold mb-3"
                style={{ color: colors.text }}
              >
                Collection Growth
              </Text>
              <View className="space-y-2">
                {stats.monthlyGrowth.map((month, index) => {
                  const monthName = new Date(month._id.year, month._id.month - 1).toLocaleDateString('en-US', { month: 'short' });
                  const maxCount = Math.max(...stats.monthlyGrowth.map(m => m.count));
                  
                  return (
                    <View key={index} className="flex-row items-center">
                      <Text
                        className="w-12 text-sm"
                        style={{ color: colors.textSecondary }}
                      >
                        {monthName}
                      </Text>
                      <View className="flex-1 mx-3">
                        <ProgressBar
                          value={month.count}
                          max={maxCount}
                          color={colors.primary}
                          height={8}
                        />
                      </View>
                      <Text
                        className="text-sm font-bold"
                        style={{ color: colors.text }}
                      >
                        {month.count}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
} 