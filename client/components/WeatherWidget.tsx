import React, { useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import notificationService from "../services/notificationService";

interface WeatherWidgetProps {
  temperature: number;
  condition: string;
  humidity: number;
  location: string;
  weatherAlerts?: Array<{
    event: string;
    description: string;
    severity: string;
    type: string;
  }>;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({
  temperature,
  condition,
  humidity,
  location,
  weatherAlerts = [],
}) => {
  const getWeatherIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case "sunny":
      case "clear":
        return "sunny";
      case "cloudy":
      case "partly cloudy":
        return "cloudy";
      case "rainy":
      case "rain":
        return "rainy";
      case "snowy":
      case "snow":
        return "snow";
      default:
        return "partly-sunny";
    }
  };

  // Send weather alert notifications
  useEffect(() => {
    weatherAlerts.forEach((alert) => {
      notificationService.sendWeatherAlertNotification(
        alert.type,
        alert.description,
        alert.severity
      );
    });
  }, [weatherAlerts]);

  return (
    <View className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-lg font-bold text-gray-800">{location}</Text>
        <Ionicons name="location" size={16} color="#6b7280" />
      </View>

      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Ionicons
            name={getWeatherIcon(condition)}
            size={32}
            color="#f59e0b"
          />
          <View className="ml-3">
            <Text className="text-2xl font-bold text-gray-800">
              {temperature}°C
            </Text>
            <Text className="text-sm text-gray-600 capitalize">
              {condition}
            </Text>
          </View>
        </View>

        <View className="items-end">
          <View className="flex-row items-center">
            <Ionicons name="water" size={16} color="#3b82f6" />
            <Text className="text-sm text-gray-700 ml-1">{humidity}%</Text>
          </View>
          <Text className="text-xs text-gray-500">Humidity</Text>
        </View>
      </View>

      {/* Weather Alerts */}
      {weatherAlerts.length > 0 && (
        <View className="mt-3 pt-3 border-t border-gray-200">
          <Text className="text-sm font-semibold text-red-600 mb-2">
            ⚠️ Weather Alerts
          </Text>
          {weatherAlerts.map((alert, index) => (
            <TouchableOpacity
              key={index}
              className="bg-red-50 p-2 rounded mb-1"
              onPress={() => {
                notificationService.sendWeatherAlertNotification(
                  alert.type,
                  alert.description,
                  alert.severity
                );
              }}
            >
              <Text className="text-xs font-medium text-red-800">
                {alert.event}
              </Text>
              <Text className="text-xs text-red-600">{alert.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};
