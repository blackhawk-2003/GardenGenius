import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  showAddButton?: boolean;
  onAddPress?: () => void;
  rightAction?: {
    icon: string;
    onPress: () => void;
  };
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  subtitle,
  showBackButton = false,
  showAddButton = false,
  onAddPress,
  rightAction,
}) => {
  return (
    <View className="bg-white px-6 py-6 border-b border-gray-100 shadow-sm">
      <View className="flex-row items-center justify-between">
        {/* Left Section */}
        <View className="flex-row items-center flex-1">
          {showBackButton && (
            <TouchableOpacity
              onPress={() => router.back()}
              className="mr-4 p-2 rounded-full bg-gray-100"
            >
              <Ionicons name="arrow-back" size={20} color="#6b7280" />
            </TouchableOpacity>
          )}

          {/* Logo */}
          <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center mr-3">
            <Image
              source={require("../assets/images/logo.png")}
              className="w-6 h-6"
              resizeMode="contain"
            />
          </View>

          {/* Title Section */}
          <View className="flex-1">
            <Text className="text-xl font-bold text-gray-800">{title}</Text>
            {subtitle && (
              <Text className="text-gray-600 text-sm mt-1">{subtitle}</Text>
            )}
          </View>
        </View>

        {/* Right Section */}
        <View className="flex-row items-center space-x-2">
          {rightAction && (
            <TouchableOpacity
              onPress={rightAction.onPress}
              className="p-2 rounded-full bg-gray-100"
            >
              <Ionicons
                name={rightAction.icon as any}
                size={20}
                color="#6b7280"
              />
            </TouchableOpacity>
          )}

          {showAddButton && onAddPress && (
            <TouchableOpacity
              onPress={onAddPress}
              className="bg-green-600 p-3 rounded-full shadow-lg"
              style={{
                shadowColor: "#22c55e",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8,
              }}
            >
              <Ionicons name="add" size={20} color="white" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};
