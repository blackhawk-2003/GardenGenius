import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../stores/themeStore";
import { router } from "expo-router";

interface StatsOverviewProps {
  stats: {
    plants: {
      total: number;
      healthy: number;
      healthPercentage: number;
    };
    tasks: {
      today: {
        total: number;
      };
    };
    streak: {
      current: number;
    };
  };
  onPress?: () => void;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({
  stats,
  onPress,
}) => {
  const { colors } = useThemeStore();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push("/(tabs)/stats");
    }
  };

  const StatItem = ({
    icon,
    value,
    label,
    color,
  }: {
    icon: string;
    value: string | number;
    label: string;
    color: string;
  }) => (
    <View className="flex-1 items-center">
      <View
        className="w-12 h-12 rounded-full items-center justify-center mb-2"
        style={{ backgroundColor: color + "20" }}
      >
        <Ionicons name={icon as any} size={24} color={color} />
      </View>
      <Text className="text-xl font-bold mb-1" style={{ color: colors.text }}>
        {value}
      </Text>
      <Text
        className="text-xs text-center"
        style={{ color: colors.textSecondary }}
      >
        {label}
      </Text>
    </View>
  );

  return (
    <TouchableOpacity
      className="p-4 rounded-2xl shadow-lg"
      style={{
        backgroundColor: colors.surface,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 8,
      }}
      onPress={handlePress}
    >
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-bold" style={{ color: colors.text }}>
          Your Progress
        </Text>
        <View className="flex-row items-center">
          <Text
            className="text-sm font-medium mr-2"
            style={{ color: colors.primary }}
          >
            View All
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.primary} />
        </View>
      </View>

      <View className="flex-row space-x-4">
        <StatItem
          icon="leaf"
          value={stats.plants.total}
          label="Plants"
          color={colors.primary}
        />
        <StatItem
          icon="checkmark-circle"
          value={`${stats.plants.healthPercentage}%`}
          label="Healthy"
          color={colors.success}
        />
        <StatItem
          icon="calendar"
          value={stats.tasks.today.total}
          label="Tasks"
          color={colors.warning}
        />
        <StatItem
          icon="flame"
          value={stats.streak.current}
          label="Streak"
          color={colors.error}
        />
      </View>
    </TouchableOpacity>
  );
};
