import React from "react";
import { View, ActivityIndicator, Text } from "react-native";

interface LoadingSpinnerProps {
  message?: string;
  size?: "small" | "large";
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = "Loading...",
  size = "large",
}) => {
  return (
    <View className="flex-1 items-center justify-center">
      <ActivityIndicator size={size} color="#22c55e" />
      <Text className="text-gray-600 mt-2">{message}</Text>
    </View>
  );
};
