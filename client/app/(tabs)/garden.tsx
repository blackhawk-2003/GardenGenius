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
import { router, useFocusEffect } from "expo-router";
import { useAuthStore } from "../../stores/authStore";
import { useThemeStore } from "../../stores/themeStore";
import api from "../../services/api";
import { PlantCard } from "../../components/PlantCard";
import { EmptyState } from "../../components/EmptyState";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { AddPlantModal } from "../../components/AddPlantModal";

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

type FilterType = "all" | "healthy" | "needs-care" | "sick";

export default function GardenScreen() {
  const { user } = useAuthStore();
  const { colors } = useThemeStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [filteredPlants, setFilteredPlants] = useState<Plant[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [showAddPlantModal, setShowAddPlantModal] = useState(false);

  useEffect(() => {
    // Only load data if user is authenticated
    if (user) {
      loadPlants();
    } else {
      setLoading(false);
    }
  }, [user]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        loadPlants();
      }
    }, [user])
  );

  useEffect(() => {
    filterPlants();
  }, [plants, activeFilter]);

  const loadPlants = async () => {
    try {
      setLoading(true);
      const response = await api.getPlants();
      if (response.success) {
        setPlants(response.data);
      } else {
        console.error("Failed to load plants:", response.error);
        Alert.alert("Error", "Failed to load plants. Please try again.");
      }
    } catch (error) {
      console.error("Error loading plants:", error);
      Alert.alert("Error", "Failed to load plants. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const filterPlants = () => {
    let filtered: Plant[] = [];

    switch (activeFilter) {
      case "healthy":
        filtered = plants.filter((plant) => plant.healthStatus === "healthy");
        break;
      case "needs-care":
        filtered = plants.filter(
          (plant) => plant.healthStatus === "needs-care"
        );
        break;
      case "sick":
        filtered = plants.filter((plant) => plant.healthStatus === "sick");
        break;
      default:
        filtered = plants;
    }

    setFilteredPlants(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPlants();
    setRefreshing(false);
  };

  const handleAddPlant = () => {
    setShowAddPlantModal(true);
  };

  const handlePlantAdded = () => {
    setShowAddPlantModal(false);
    loadPlants();
  };

  const handlePlantPress = (plantId: string) => {
    // Navigate to plant details screen
    router.push(`/plant/${plantId}`);
  };

  const handleWaterPlant = async (plantId: string) => {
    try {
      const response = await api.waterPlant(plantId);
      if (response.success) {
        await loadPlants(); // Refresh the list
        Alert.alert("Success", "Plant watered successfully!");
      } else {
        Alert.alert("Error", "Failed to water plant. Please try again.");
      }
    } catch (error) {
      console.error("Error watering plant:", error);
      Alert.alert("Error", "Failed to water plant. Please try again.");
    }
  };

  const handleFertilizePlant = async (plantId: string) => {
    try {
      const response = await api.fertilizePlant(plantId);
      if (response.success) {
        await loadPlants(); // Refresh the list
        Alert.alert("Success", "Plant fertilized successfully!");
      } else {
        Alert.alert("Error", "Failed to fertilize plant. Please try again.");
      }
    } catch (error) {
      console.error("Error fertilizing plant:", error);
      Alert.alert("Error", "Failed to fertilize plant. Please try again.");
    }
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
                  My Garden
                </Text>
                <Text
                  className="text-xs mt-0.5"
                  style={{ color: colors.textSecondary }}
                >
                  {plants.length} plant{plants.length !== 1 ? "s" : ""} in your
                  collection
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

      {/* Filter Tabs */}
      <View
        className="px-4 py-3 border-b"
        style={{
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 2 }}
        >
          {[
            { key: "all", label: "All", icon: "leaf" },
            { key: "healthy", label: "Healthy", icon: "checkmark-circle" },
            { key: "needs-care", label: "Needs Care", icon: "warning" },
            { key: "sick", label: "Sick", icon: "medical" },
          ].map((filter) => (
            <TouchableOpacity
              key={filter.key}
              className={`mr-3 py-2.5 px-4 rounded-full flex-row items-center ${
                activeFilter === filter.key ? "border-2" : "border"
              }`}
              style={{
                backgroundColor:
                  activeFilter === filter.key
                    ? colors.primaryLight
                    : colors.surfaceSecondary,
                borderColor:
                  activeFilter === filter.key ? colors.primary : colors.border,
              }}
              onPress={() => setActiveFilter(filter.key as FilterType)}
            >
              <Ionicons
                name={filter.icon as any}
                size={18}
                color={
                  activeFilter === filter.key
                    ? colors.primary
                    : colors.textSecondary
                }
                style={{ marginRight: 6 }}
              />
              <Text
                className="text-sm font-medium"
                style={{
                  color:
                    activeFilter === filter.key
                      ? colors.primary
                      : colors.textSecondary,
                }}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {filteredPlants.length === 0 ? (
          <EmptyState
            icon="leaf"
            title={
              activeFilter === "all"
                ? "No Plants Yet"
                : `No ${activeFilter.replace("-", " ")} Plants`
            }
            message={
              activeFilter === "all"
                ? "Start your gardening journey by adding your first plant!"
                : `You don't have any ${activeFilter.replace(
                    "-",
                    " "
                  )} plants at the moment.`
            }
            actionText={
              activeFilter === "all" ? "Add Your First Plant" : "Add Plant"
            }
            onAction={handleAddPlant}
          />
        ) : (
          <View className="p-4 space-y-4">
            {filteredPlants.map((plant) => (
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
                onWater={() => handleWaterPlant(plant._id)}
                onFertilize={() => handleFertilizePlant(plant._id)}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Add Plant Modal */}
      <AddPlantModal
        visible={showAddPlantModal}
        onClose={() => setShowAddPlantModal(false)}
        onPlantAdded={handlePlantAdded}
      />
    </View>
  );
}
