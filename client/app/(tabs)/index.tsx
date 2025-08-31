import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuthStore } from "../../stores/authStore";
import { useThemeStore } from "../../stores/themeStore";
import api from "../../services/api";
import locationService from "../../services/locationService";
import { CareSchedule } from "../../components/CareSchedule";
import { PlantCard } from "../../components/PlantCard";
import { WeatherWidget } from "../../components/WeatherWidget";
import { EmptyState } from "../../components/EmptyState";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { AddPlantModal } from "../../components/AddPlantModal";
import notificationService from "../../services/notificationService";
import { StatsOverview } from "../../components/StatsOverview";

interface Plant {
  _id: string;
  name: string;
  species: string;
  imageUrl?: string;
  healthStatus: "healthy" | "needs-care" | "sick";
  lastWatered: string;
  nextWatering: string;
  lastFertilized?: string;
  nextFertilizing?: string;
  location: string;
}

interface CareTask {
  id: string;
  type: "watering" | "fertilizing" | "pruning" | "repotting";
  plantName: string;
  plantId: string;
  dueDate: string;
  completed: boolean;
  isOverdue?: boolean;
  daysOverdue?: number;
  priority?: "high" | "normal";
}

interface WeatherData {
  temperature: number;
  condition: string;
  humidity: number;
  location: string;
  feelsLike?: number;
  windSpeed?: number;
  visibility?: number;
  sunrise?: string;
  sunset?: string;
  icon?: string;
  coordinates?: {
    lat: number;
    lon: number;
  };
}

interface WeatherAlert {
  event: string;
  description: string;
  severity: string;
  type: string;
  start: string;
  end: string;
}

export default function HomeScreen() {
  const { user } = useAuthStore();
  const { colors } = useThemeStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [tasks, setTasks] = useState<CareTask[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherAlerts, setWeatherAlerts] = useState<WeatherAlert[]>([]);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
    isFallback?: boolean;
    cityName?: string;
  } | null>(null);
  const [showAddPlantModal, setShowAddPlantModal] = useState(false);
  const [stats, setStats] = useState<{
    plants: { total: number; healthy: number; healthPercentage: number };
    tasks: { today: { total: number } };
    streak: { current: number };
  } | null>(null);

  useEffect(() => {
    // Only load data if user is authenticated
    if (user) {
      loadData();
      // Initialize notifications
      notificationService.initialize();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);

      // Wait a bit to ensure auth token is properly set
      await new Promise(resolve => setTimeout(resolve, 100));

      // Get user location first
      await loadUserLocation();

      // Load data sequentially to ensure proper dependency
      try {
        await loadPlants();
      } catch (error) {
        console.error("Error loading plants:", error);
      }

      try {
        await loadTasks();
      } catch (error) {
        console.error("Error loading tasks:", error);
      }

      try {
        await loadWeather();
      } catch (error) {
        console.error("Error loading weather:", error);
      }

      try {
        await loadWeatherAlerts();
      } catch (error) {
        console.error("Error loading weather alerts:", error);
      }

      try {
        await loadStats();
      } catch (error) {
        console.error("Error loading stats:", error);
      }
    } catch (error) {
      console.error("Error loading data:", error);
      Alert.alert("Error", "Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadUserLocation = async () => {
    try {
      console.log("HomeScreen: Loading user location...");
      const location = await locationService.getLocationWithFallback();
      setUserLocation(location);

      if ("isFallback" in location && location.isFallback) {
        console.log("HomeScreen: Using fallback location (New York)");
      } else {
        console.log("HomeScreen: Using real user location:", location);

        // Get city name from coordinates
        try {
          const cityName = await locationService.getLocationName(
            location.latitude,
            location.longitude
          );
          console.log("HomeScreen: City name resolved:", cityName);

          // Update location with city name
          setUserLocation({
            ...location,
            cityName: cityName,
          });
        } catch (geocodeError) {
          console.error("HomeScreen: Error getting city name:", geocodeError);
        }
      }
    } catch (error) {
      console.error("HomeScreen: Error loading location:", error);
      // Use fallback location
      setUserLocation({
        latitude: 40.7128,
        longitude: -74.006,
        isFallback: true,
        cityName: "New York, NY",
      });
    }
  };

  const loadPlants = async () => {
    try {
      const response = await api.getPlants();
      if (response.success) {
        setPlants(response.data);
      } else {
        console.error("Error loading plants:", response.error);
        setPlants([]);
      }
    } catch (error) {
      console.error("Error loading plants:", error);
      setPlants([]);
    }
  };

  const loadTasks = async () => {
    try {
      // Get plant care tasks
      const plantTasksResponse = await api.getTodayTasks();
      console.log("Plant tasks response:", plantTasksResponse); // Debug log
      let plantTasks = [];
      if (plantTasksResponse.success) {
        plantTasks = plantTasksResponse.data.filter((task) => task?.id);
      }

      // Get custom tasks
      const customTasksResponse = await api.getAllTasks({
        status: "pending",
        due: "today",
      });
      console.log("Custom tasks response:", customTasksResponse); // Debug log
      let customTasks = [];
      if (customTasksResponse.success) {
        customTasks = customTasksResponse.data.map((task) => ({
          id: task._id,
          type: task.category,
          plantName: task.plantId?.name || task.title,
          dueDate: task.dueDate,
          completed: task.status === "completed",
          isOverdue: task.isOverdue,
          daysOverdue: task.daysOverdue,
          priority: task.priority === "urgent" ? "high" : "normal",
        }));
      }

      // Combine and deduplicate tasks
      const allTasks = [...plantTasks, ...customTasks];
      const uniqueTasks = allTasks.filter(
        (task, index, self) => index === self.findIndex((t) => t.id === task.id)
      );

      console.log("Final tasks:", uniqueTasks); // Debug log
      setTasks(uniqueTasks);
    } catch (error) {
      console.error("Error loading tasks:", error);
      setTasks([]);
    }
  };

  const loadWeather = async () => {
    try {
      if (!userLocation) {
        console.log("HomeScreen: No location available, skipping weather load");
        return;
      }

      console.log("HomeScreen: Loading weather for location:", userLocation);

      const response = await api.getCurrentWeather(
        userLocation.latitude,
        userLocation.longitude,
        userLocation.cityName || undefined
      );

      if (response.success) {
        // Use the location name from the API response if available, otherwise use our resolved city name
        const weatherData = {
          ...response.data,
          location:
            response.data.location ||
            userLocation.cityName ||
            "Unknown Location",
        };

        setWeather(weatherData);
        console.log("HomeScreen: Weather loaded successfully:", weatherData);
      } else {
        console.error("Error loading weather:", response.error);
        setWeather(null);
      }
    } catch (error) {
      console.error("Error loading weather:", error);
      setWeather(null);
    }
  };

  const loadWeatherAlerts = async () => {
    try {
      if (!userLocation) {
        console.log(
          "HomeScreen: No location available, skipping weather alerts load"
        );
        return;
      }

      console.log(
        "HomeScreen: Loading weather alerts for location:",
        userLocation
      );

      const response = await api.getWeatherAlerts(
        userLocation.latitude as any,
        userLocation.longitude as any
      );

      if (response.success) {
        setWeatherAlerts(response.data || []);
        console.log(
          "HomeScreen: Weather alerts loaded successfully:",
          response.data
        );
      } else {
        console.error("Error loading weather alerts:", response.error);
        setWeatherAlerts([]);
      }
    } catch (error) {
      console.error("Error loading weather alerts:", error);
      setWeatherAlerts([]);
    }
  };

  const loadStats = async () => {
    try {
      const response = await api.getStats();
      if (response.success) {
        // Calculate total tasks for today (plant-based + custom tasks)
        const plantTasksCount = tasks.length;

        // Get custom tasks count from the API response if available
        const customTasksCount = response.data?.tasks?.today?.custom || 0;
        const totalTasksToday = plantTasksCount + customTasksCount;

        // Update stats with actual task count
        const updatedStats = {
          ...response.data,
          tasks: {
            ...response.data.tasks,
            today: {
              ...response.data.tasks?.today,
              total: totalTasksToday,
            },
          },
        };
        setStats(updatedStats);
      }
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleTaskComplete = async (taskId: string) => {
    try {
      // Update task completion status via API
      await api.completeTask(taskId);

      // Reload tasks to get updated data
      await loadTasks();

      // Update stats with new task count
      await loadStats();

      // Send notification for task completion
      const task = tasks.find((t) => t.id === taskId);
      if (task) {
        await notificationService.sendPlantCareNotification(
          task.plantName,
          task.type,
          false
        );
      }

      Alert.alert("Success", "Task completed!");
    } catch (error) {
      console.error("Error completing task:", error);
      Alert.alert("Error", "Failed to complete task. Please try again.");
    }
  };

  const handlePlantPress = (plantId: string) => {
    // Navigate to plant details screen
    router.push(`/plant/${plantId}`);
  };

  const handleAddPlant = () => {
    setShowAddPlantModal(true);
  };

  const handlePlantAdded = () => {
    loadPlants(); // Reload plants after adding new one
  };

  const handleTaskCreated = async () => {
    // Reload tasks and stats when a new task is created
    await loadTasks();
    await loadStats();
  };

  const handleIdentifyPlant = () => {
    router.push("/(tabs)/identify");
  };

  if (loading) {
    return <LoadingSpinner message="Loading your garden..." />;
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      {/* Header with proper status bar handling */}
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
                <Image
                  source={require("../../assets/images/logo.png")}
                  className="w-5 h-5"
                  resizeMode="contain"
                />
              </View>
              <View className="flex-1">
                <Text
                  className="text-base font-semibold"
                  style={{ color: colors.text }}
                >
                  Welcome back, {user?.name?.split(" ")[0] || "Gardener"}! 👋
                </Text>
                <Text
                  className="text-xs mt-0.5"
                  style={{ color: colors.textSecondary }}
                >
                  Let&apos;s check on your plants today
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={handleAddPlant}
              className="p-2 rounded-full ml-3"
              style={{ backgroundColor: colors.primary }}
            >
              <Ionicons name="add" size={18} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Weather Widget */}
        {weather && (
          <View className="mx-4 mt-6">
            <WeatherWidget
              temperature={weather.temperature}
              condition={weather.condition}
              humidity={weather.humidity}
              location={weather.location}
              weatherAlerts={weatherAlerts}
            />
          </View>
        )}

        {/* Quick Actions Section */}
        <View
          className="mx-4 mt-6 rounded-2xl shadow-md border"
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            padding: 0,
            overflow: "hidden",
          }}
        >
          <View className="flex-row items-center px-6 pt-6 pb-2">
            <Ionicons name="flash" size={20} color={colors.primary} />
            <Text
              className="text-xl font-bold ml-2"
              style={{ color: colors.text }}
            >
              Quick Actions
            </Text>
          </View>
          <View className="flex-row justify-between px-6 pt-2 pb-6">
            <TouchableOpacity
              className="w-[48%] items-center justify-center rounded-2xl"
              style={{
                backgroundColor: colors.primary,
                minHeight: 96,
                borderWidth: 1,
                borderColor: colors.border,
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 6,
                elevation: 4,
                paddingVertical: 16,
                paddingHorizontal: 12,
              }}
              onPress={handleAddPlant}
              activeOpacity={0.85}
            >
              <View className="bg-white/20 p-3 rounded-full mb-2">
                <Ionicons name="add" size={24} color="white" />
              </View>
              <Text className="text-white font-semibold text-sm text-center">
                Add Plant
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="w-[48%] items-center justify-center rounded-2xl"
              style={{
                backgroundColor: colors.success,
                minHeight: 96,
                borderWidth: 1,
                borderColor: colors.border,
                shadowColor: colors.success,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 6,
                elevation: 4,
                paddingVertical: 16,
                paddingHorizontal: 12,
              }}
              onPress={handleIdentifyPlant}
              activeOpacity={0.85}
            >
              <View className="bg-white/20 p-3 rounded-full mb-2">
                <Ionicons name="camera" size={24} color="white" />
              </View>
              <Text className="text-white font-semibold text-sm text-center">
                Identify
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Overview Section */}
        {stats && (
          <View className="mx-4 mt-6">
            <StatsOverview stats={stats} />
          </View>
        )}

        {/* Today's Tasks Section */}
        <View
          className="mx-4 mt-6 rounded-2xl shadow-md border"
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            padding: 0,
            overflow: "hidden",
          }}
        >
          <CareSchedule
            tasks={tasks}
            onTaskComplete={handleTaskComplete}
            onTaskCreated={handleTaskCreated}
          />
        </View>

        {/* Recent Plants Section */}
        <View
          className="mx-4 mt-6 mb-8 rounded-2xl shadow-md border"
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            padding: 0,
            overflow: "hidden",
          }}
        >
          <View className="flex-row items-center justify-between px-6 pt-6 pb-2">
            <View className="flex-row items-center">
              <Ionicons name="leaf" size={20} color={colors.primary} />
              <Text
                className="text-xl font-bold ml-2"
                style={{ color: colors.text }}
              >
                Recent Plants
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/garden")}
              className="px-3 py-1 rounded-full"
              style={{ backgroundColor: colors.primaryLight }}
              activeOpacity={0.85}
            >
              <Text
                className="font-semibold text-sm"
                style={{ color: colors.primary }}
              >
                View All
              </Text>
            </TouchableOpacity>
          </View>
          <View className="px-6 pb-6">
            {plants.length === 0 ? (
              <EmptyState
                icon="leaf"
                title="No Plants Yet"
                message="Start your gardening journey by adding your first plant!"
                actionText="Add Your First Plant"
                onAction={handleAddPlant}
              />
            ) : (
              <View className="space-y-3">
                {plants.slice(0, 3).map((plant) => (
                  <PlantCard
                    key={plant._id}
                    id={plant._id}
                    name={plant.name}
                    species={plant.species}
                    imageUrl={plant.imageUrl}
                    healthStatus={plant.healthStatus}
                    lastWatered={new Date(plant.lastWatered)}
                    nextWatering={new Date(plant.nextWatering)}
                    lastFertilized={
                      plant.lastFertilized
                        ? new Date(plant.lastFertilized)
                        : undefined
                    }
                    nextFertilizing={
                      plant.nextFertilizing
                        ? new Date(plant.nextFertilizing)
                        : undefined
                    }
                    onPress={handlePlantPress}
                  />
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Add Plant Modal */}
        <AddPlantModal
          visible={showAddPlantModal}
          onClose={() => setShowAddPlantModal(false)}
          onPlantAdded={handlePlantAdded}
        />
      </ScrollView>
    </View>
  );
}
