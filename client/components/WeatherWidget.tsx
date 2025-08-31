import React, { useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import notificationService from "../services/notificationService";
import { useThemeStore } from "../stores/themeStore";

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

  const { colors } = useThemeStore();

  return (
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
            <Ionicons name="location" size={18} color={colors.primary} />
            <Text
              className="text-base font-semibold ml-2"
              style={{ color: colors.text }}
            >
              {location}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View
              className="w-14 h-14 rounded-full items-center justify-center"
              style={{ backgroundColor: colors.primaryLight }}
            >
              <Ionicons
                name={getWeatherIcon(condition)}
                size={32}
                color={colors.primary}
              />
            </View>
            <View className="ml-4">
              <Text
                className="text-2xl font-bold"
                style={{ color: colors.text }}
              >
                {temperature}°C
              </Text>
              <Text
                className="text-sm capitalize"
                style={{ color: colors.textSecondary }}
              >
                {condition}
              </Text>
            </View>
          </View>

          <View className="items-end">
            <View
              className="px-3 py-1.5 rounded-full flex-row items-center"
              style={{ backgroundColor: colors.surfaceSecondary }}
            >
              <Ionicons name="water" size={16} color={colors.primary} />
              <Text
                className="text-sm font-medium ml-1.5"
                style={{ color: colors.text }}
              >
                {humidity}%
              </Text>
            </View>
            <Text
              className="text-xs mt-1"
              style={{ color: colors.textSecondary }}
            >
              Humidity
            </Text>
          </View>
        </View>

        {/* Weather Alerts */}
        {weatherAlerts.length > 0 && (
          <View
            className="mt-4 pt-4 border-t"
            style={{ borderColor: colors.border }}
          >
            <View className="flex-row items-center mb-2">
              <Ionicons name="warning" size={18} color={colors.error} />
              <Text
                className="text-base font-semibold ml-2"
                style={{ color: colors.error }}
              >
                Weather Alerts
              </Text>
            </View>
            <View className="space-y-2">
              {weatherAlerts.map((alert, index) => (
                <TouchableOpacity
                  key={index}
                  className="p-3 rounded-xl"
                  style={{ backgroundColor: colors.errorLight }}
                  onPress={() => {
                    notificationService.sendWeatherAlertNotification(
                      alert.type,
                      alert.description,
                      alert.severity
                    );
                  }}
                >
                  <Text
                    className="text-sm font-semibold mb-0.5"
                    style={{ color: colors.error }}
                  >
                    {alert.event}
                  </Text>
                  <Text className="text-xs" style={{ color: colors.error }}>
                    {alert.description}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>
    </View>
  );
};
