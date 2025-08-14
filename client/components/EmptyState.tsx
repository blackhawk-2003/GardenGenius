import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface EmptyStateProps {
  title: string;
  message: string;
  icon?: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  icon = "leaf",
  actionText,
  onAction,
}) => {
  return (
    <View className="flex-1 items-center justify-center px-6">
      <Ionicons name={icon as any} size={64} color="#d1d5db" />
      <Text className="text-xl font-bold text-gray-800 mt-4 text-center">
        {title}
      </Text>
      <Text className="text-gray-600 text-center mt-2 mb-6">{message}</Text>

      {actionText && onAction && (
        <TouchableOpacity
          className="bg-green-500 px-6 py-3 rounded-lg"
          onPress={onAction}
        >
          <Text className="text-white font-semibold">{actionText}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};
