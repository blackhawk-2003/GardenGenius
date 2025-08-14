import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface PlantCardProps {
  id: string;
  name: string;
  species: string;
  imageUrl?: string;
  healthStatus: "healthy" | "needs-care" | "sick";
  lastWatered: Date;
  nextWatering: Date;
  lastFertilized?: Date;
  nextFertilizing?: Date;
  onPress: (id: string) => void;
  onWater?: () => void;
  onFertilize?: () => void;
}

export const PlantCard: React.FC<PlantCardProps> = ({
  id,
  name,
  species,
  imageUrl,
  healthStatus,
  lastWatered,
  nextWatering,
  lastFertilized,
  nextFertilizing,
  onPress,
  onWater,
  onFertilize,
}) => {
  const getHealthColor = () => {
    switch (healthStatus) {
      case "healthy":
        return "bg-green-100 border-green-300";
      case "needs-care":
        return "bg-yellow-100 border-yellow-300";
      case "sick":
        return "bg-red-100 border-red-300";
      default:
        return "bg-gray-100 border-gray-300";
    }
  };

  const getHealthIcon = () => {
    switch (healthStatus) {
      case "healthy":
        return "checkmark-circle";
      case "needs-care":
        return "warning";
      case "sick":
        return "close-circle";
      default:
        return "help-circle";
    }
  };

  const getHealthText = () => {
    switch (healthStatus) {
      case "healthy":
        return "Healthy";
      case "needs-care":
        return "Needs Care";
      case "sick":
        return "Sick";
      default:
        return "Unknown";
    }
  };

  // Calculate overdue status
  const now = new Date();
  const wateringOverdue = nextWatering < now;
  const fertilizingOverdue = nextFertilizing && nextFertilizing < now;

  const wateringDaysOverdue = wateringOverdue
    ? Math.floor(
        (now.getTime() - nextWatering.getTime()) / (1000 * 60 * 60 * 24)
      )
    : 0;
  const fertilizingDaysOverdue = fertilizingOverdue
    ? Math.floor(
        (now.getTime() - nextFertilizing.getTime()) / (1000 * 60 * 60 * 24)
      )
    : 0;

  const getCareStatusText = () => {
    if (wateringOverdue && fertilizingOverdue) {
      return `Watering ${wateringDaysOverdue}d overdue, Fertilizing ${fertilizingDaysOverdue}d overdue`;
    } else if (wateringOverdue) {
      return `Watering ${wateringDaysOverdue} day${
        wateringDaysOverdue > 1 ? "s" : ""
      } overdue`;
    } else if (fertilizingOverdue) {
      return `Fertilizing ${fertilizingDaysOverdue} day${
        fertilizingDaysOverdue > 1 ? "s" : ""
      } overdue`;
    } else {
      const daysUntilWatering = Math.ceil(
        (nextWatering.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
      return `Next watering in ${daysUntilWatering} day${
        daysUntilWatering > 1 ? "s" : ""
      }`;
    }
  };

  const getCareStatusColor = () => {
    if (wateringOverdue || fertilizingOverdue) {
      return healthStatus === "sick" ? "#ef4444" : "#f59e0b";
    }
    return "#22c55e";
  };

  return (
    <View className={`p-4 rounded-lg border-2 ${getHealthColor()} mb-3`}>
      {/* Main Plant Info */}
      <TouchableOpacity onPress={() => onPress(id)}>
        <View className="flex-row items-center">
          <View className="w-16 h-16 rounded-full bg-gray-200 mr-4 items-center justify-center">
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                className="w-16 h-16 rounded-full"
              />
            ) : (
              <Ionicons name="leaf" size={24} color="#22c55e" />
            )}
          </View>

          <View className="flex-1">
            <Text className="text-lg font-bold text-gray-800">{name}</Text>
            <Text className="text-sm text-gray-600 mb-1">{species}</Text>

            <View className="flex-row items-center mb-1">
              <Ionicons
                name={getHealthIcon()}
                size={16}
                color={
                  healthStatus === "healthy"
                    ? "#22c55e"
                    : healthStatus === "needs-care"
                    ? "#f59e0b"
                    : "#ef4444"
                }
              />
              <Text className="text-sm text-gray-700 ml-1">
                {getHealthText()}
              </Text>
            </View>

            <Text
              className="text-xs text-gray-500"
              style={{ color: getCareStatusColor() }}
            >
              {getCareStatusText()}
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={20} color="#6b7280" />
        </View>
      </TouchableOpacity>

      {/* Quick Action Buttons */}
      {(wateringOverdue || fertilizingOverdue) && (onWater || onFertilize) && (
        <View className="flex-row space-x-2 mt-3 pt-3 border-t border-gray-200">
          {wateringOverdue && onWater && (
            <TouchableOpacity
              onPress={onWater}
              className="flex-1 bg-blue-500 py-2 px-3 rounded-lg flex-row items-center justify-center"
            >
              <Ionicons name="water" size={16} color="white" />
              <Text className="text-white font-semibold ml-1">Water Now</Text>
            </TouchableOpacity>
          )}

          {fertilizingOverdue && onFertilize && (
            <TouchableOpacity
              onPress={onFertilize}
              className="flex-1 bg-green-500 py-2 px-3 rounded-lg flex-row items-center justify-center"
            >
              <Ionicons name="nutrition" size={16} color="white" />
              <Text className="text-white font-semibold ml-1">
                Fertilize Now
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};
