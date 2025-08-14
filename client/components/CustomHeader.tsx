import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

interface CustomHeaderProps {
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

export const CustomHeader: React.FC<CustomHeaderProps> = ({
  title,
  subtitle,
  showBackButton = false,
  showAddButton = false,
  onAddPress,
  rightAction,
}) => {
  return (
    <View className="bg-white border-b border-gray-200 px-4 py-2">
      <View className="flex-row items-center justify-between">
        {/* Left Section */}
        <View className="flex-row items-center flex-1">
          {showBackButton && (
            <TouchableOpacity
              onPress={() => router.back()}
              className="mr-2 p-1 rounded-full bg-gray-100"
            >
              <Ionicons name="arrow-back" size={14} color="#6b7280" />
            </TouchableOpacity>
          )}

          {/* Logo and Title */}
          <View className="flex-row items-center flex-1">
            <View className="w-4 h-4 bg-green-100 rounded-full items-center justify-center mr-2">
              <Image
                source={require("../assets/images/logo.png")}
                className="w-2.5 h-2.5"
                resizeMode="contain"
              />
            </View>

            <View className="flex-1">
              <Text className="text-sm font-medium text-gray-800">{title}</Text>
              {subtitle && (
                <Text className="text-gray-500 text-xs">{subtitle}</Text>
              )}
            </View>
          </View>
        </View>

        {/* Right Section */}
        <View className="flex-row items-center space-x-1">
          {rightAction && (
            <TouchableOpacity
              onPress={rightAction.onPress}
              className="p-1 rounded-full bg-gray-100"
            >
              <Ionicons
                name={rightAction.icon as any}
                size={14}
                color="#6b7280"
              />
            </TouchableOpacity>
          )}

          {showAddButton && onAddPress && (
            <TouchableOpacity
              onPress={onAddPress}
              className="bg-green-600 p-1 rounded-full"
            >
              <Ionicons name="add" size={14} color="white" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};
