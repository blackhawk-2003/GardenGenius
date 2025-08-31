import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router } from "expo-router";
import { useAuthStore } from "../../stores/authStore";
import { useThemeStore } from "../../stores/themeStore";
import api from "../../services/api";
import { LoadingSpinner } from "../../components/LoadingSpinner";

interface Plant {
  _id: string;
  name: string;
  species: string;
  imageUrl?: string;
  category:
    | "Indoor"
    | "Outdoor"
    | "Succulent"
    | "Herb"
    | "Flower"
    | "Tree"
    | "Other";
  healthStatus: "healthy" | "needs-care" | "sick";
  lastWatered: string;
  nextWatering: string;
  lastFertilized?: string;
  nextFertilizing?: string;
  location: string;
  description?: string;
  careInstructions?: {
    watering: string;
    light: string;
    temperature: string;
    humidity: string;
  };
  wateringFrequency?: number;
  fertilizingFrequency?: number;
  notes?: string;
}

interface EditFormData {
  name: string;
  species: string;
  location: string;
  description: string;
  category:
    | "Indoor"
    | "Outdoor"
    | "Succulent"
    | "Herb"
    | "Flower"
    | "Tree"
    | "Other";
  wateringFrequency: string;
  fertilizingFrequency: string;
  notes: string;
  careInstructions: {
    watering: string;
    light: string;
    temperature: string;
    humidity: string;
  };
}

export default function PlantDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const { colors } = useThemeStore();
  const [loading, setLoading] = useState(true);
  const [plant, setPlant] = useState<Plant | null>(null);
  const [watering, setWatering] = useState(false);
  const [fertilizing, setFertilizing] = useState(false);

  // Edit modal states
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [formData, setFormData] = useState<EditFormData>({
    name: "",
    species: "",
    location: "",
    description: "",
    category: "Indoor",
    wateringFrequency: "",
    fertilizingFrequency: "",
    notes: "",
    careInstructions: {
      watering: "",
      light: "",
      temperature: "",
      humidity: "",
    },
  });

  useEffect(() => {
    if (id && user) {
      loadPlantDetails();
    }
  }, [id, user, loadPlantDetails]);

  const loadPlantDetails = async () => {
    try {
      setLoading(true);
      const response = await api.getPlant(id);
      if (response.success) {
        setPlant(response.data);
      } else {
        console.error("Failed to load plant details:", response.error);
        Alert.alert("Error", "Failed to load plant details. Please try again.");
      }
    } catch (error) {
      console.error("Error loading plant details:", error);
      Alert.alert("Error", "Failed to load plant details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleWaterPlant = async () => {
    if (!plant) return;

    try {
      setWatering(true);
      const response = await api.waterPlant(plant._id);
      if (response.success) {
        await loadPlantDetails(); // Refresh plant data
        Alert.alert("Success", "Plant watered successfully!");
      } else {
        Alert.alert("Error", "Failed to water plant. Please try again.");
      }
    } catch (error) {
      console.error("Error watering plant:", error);
      Alert.alert("Error", "Failed to water plant. Please try again.");
    } finally {
      setWatering(false);
    }
  };

  const handleFertilizePlant = async () => {
    if (!plant) return;

    try {
      setFertilizing(true);
      const response = await api.fertilizePlant(plant._id);
      if (response.success) {
        await loadPlantDetails(); // Refresh plant data
        Alert.alert("Success", "Plant fertilized successfully!");
      } else {
        Alert.alert("Error", "Failed to fertilize plant. Please try again.");
      }
    } catch (error) {
      console.error("Error fertilizing plant:", error);
      Alert.alert("Error", "Failed to fertilize plant. Please try again.");
    } finally {
      setFertilizing(false);
    }
  };

  const handleEditPlant = () => {
    if (!plant) return;

    console.log("Opening edit modal for plant:", plant.name);

    // Initialize form data with current plant data
    setFormData({
      name: plant.name || "",
      species: plant.species || "",
      location: plant.location || "",
      description: plant.description || "",
      category: plant.category || "Indoor",
      wateringFrequency: plant.wateringFrequency?.toString() || "7",
      fertilizingFrequency: plant.fertilizingFrequency?.toString() || "30",
      notes: plant.notes || "",
      careInstructions: {
        watering: plant.careInstructions?.watering || "",
        light: plant.careInstructions?.light || "",
        temperature: plant.careInstructions?.temperature || "",
        humidity: plant.careInstructions?.humidity || "",
      },
    });

    setEditModalVisible(true);
    console.log("Modal visible set to true");
  };

  const handleCloseEditModal = () => {
    setEditModalVisible(false);
  };

  const handleSavePlant = async () => {
    if (!plant) return;

    // Validation
    if (!formData.name.trim()) {
      Alert.alert("Error", "Plant name is required");
      return;
    }

    if (!formData.species.trim()) {
      Alert.alert("Error", "Plant species is required");
      return;
    }

    try {
      setEditLoading(true);

      const updateData = {
        name: formData.name.trim(),
        species: formData.species.trim(),
        location: formData.location.trim(),
        description: formData.description.trim(),
        category: formData.category,
        wateringFrequency: parseInt(formData.wateringFrequency) || 7,
        fertilizingFrequency: parseInt(formData.fertilizingFrequency) || 30,
        notes: formData.notes.trim(),
        careInstructions: {
          watering: formData.careInstructions.watering.trim(),
          light: formData.careInstructions.light.trim(),
          temperature: formData.careInstructions.temperature.trim(),
          humidity: formData.careInstructions.humidity.trim(),
        },
      };

      const response = await api.updatePlant(plant._id, updateData);

      if (response.success) {
        await loadPlantDetails(); // Refresh plant data
        Alert.alert("Success", "Plant updated successfully!");
        handleCloseEditModal();
      } else {
        Alert.alert("Error", "Failed to update plant. Please try again.");
      }
    } catch (error) {
      console.error("Error updating plant:", error);
      Alert.alert("Error", "Failed to update plant. Please try again.");
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeletePlant = () => {
    Alert.alert(
      "Delete Plant",
      `Are you sure you want to delete ${plant?.name}? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await api.deletePlant(plant!._id);
              if (response.success) {
                Alert.alert("Success", "Plant deleted successfully!");
                router.back();
              } else {
                Alert.alert(
                  "Error",
                  "Failed to delete plant. Please try again."
                );
              }
            } catch (error) {
              console.error("Error deleting plant:", error);
              Alert.alert("Error", "Failed to delete plant. Please try again.");
            }
          },
        },
      ]
    );
  };

  const getHealthStatusColor = (status: string) => {
    switch (status) {
      case "healthy":
        return colors.success;
      case "needs-care":
        return colors.warning;
      case "sick":
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getHealthStatusIcon = (status: string) => {
    switch (status) {
      case "healthy":
        return "checkmark-circle";
      case "needs-care":
        return "warning";
      case "sick":
        return "medical";
      default:
        return "help-circle";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getDaysUntil = (dateString: string) => {
    const today = new Date();
    const targetDate = new Date(dateString);
    const diffTime = targetDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return `${Math.abs(diffDays)} days overdue`;
    } else if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Tomorrow";
    } else {
      return `In ${diffDays} days`;
    }
  };

  const renderFormField = (
    label: string,
    value: string,
    onChangeText: (text: string) => void,
    placeholder: string,
    multiline: boolean = false,
    keyboardType: "default" | "numeric" = "default"
  ) => (
    <View className="mb-4">
      <Text
        className="text-sm font-semibold mb-2"
        style={{ color: colors.text }}
      >
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        keyboardType={keyboardType}
        className={`px-4 py-3 rounded-xl text-base ${
          multiline ? "min-h-[80px]" : ""
        }`}
        style={{
          backgroundColor: colors.surfaceSecondary,
          color: colors.text,
          borderColor: colors.border,
          borderWidth: 1,
        }}
      />
    </View>
  );

  if (loading) {
    return <LoadingSpinner message="Loading plant details..." />;
  }

  if (!plant) {
    return (
      <View
        className="flex-1 justify-center items-center"
        style={{ backgroundColor: colors.background }}
      >
        <Text style={{ color: colors.text }}>Plant not found</Text>
      </View>
    );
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
              <TouchableOpacity
                onPress={() => router.back()}
                className="p-2 rounded-full mr-3"
                style={{ backgroundColor: colors.surfaceSecondary }}
              >
                <Ionicons name="arrow-back" size={20} color={colors.text} />
              </TouchableOpacity>
              <View className="flex-1">
                <Text
                  className="text-base font-semibold"
                  style={{ color: colors.text }}
                >
                  {plant.name}
                </Text>
                <Text
                  className="text-xs mt-0.5"
                  style={{ color: colors.textSecondary }}
                >
                  {plant.species}
                </Text>
              </View>
            </View>
            <View className="flex-row space-x-2">
              <TouchableOpacity
                onPress={handleEditPlant}
                className="p-2 rounded-full"
                style={{ backgroundColor: colors.primaryLight }}
              >
                <Ionicons
                  name="create-outline"
                  size={18}
                  color={colors.primary}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDeletePlant}
                className="p-2 rounded-full"
                style={{ backgroundColor: colors.error + "20" }}
              >
                <Ionicons name="trash-outline" size={18} color={colors.error} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Plant Image Card */}
        <View className="mx-6 mt-4">
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            {plant?.imageUrl ? (
              <Image
                source={{ uri: plant.imageUrl }}
                className="w-full h-64"
                resizeMode="cover"
              />
            ) : (
              <View className="items-center justify-center h-64">
                <View
                  className="w-20 h-20 rounded-full items-center justify-center mb-4"
                  style={{ backgroundColor: colors.primaryLight }}
                >
                  <Ionicons name="leaf" size={40} color={colors.primary} />
                </View>
                <Text
                  className="text-lg font-semibold"
                  style={{ color: colors.text }}
                >
                  No Image Available
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Quick Actions Card */}
        <View className="mx-6 mt-4">
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-4">
              <View className="flex-row items-center mb-3">
                <Ionicons name="leaf" size={18} color={colors.primary} />
                <Text
                  className="text-base font-semibold ml-2"
                  style={{ color: colors.text }}
                >
                  Quick Actions
                </Text>
              </View>
              <View className="flex-row justify-between px-2">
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
                  onPress={handleWaterPlant}
                  disabled={watering}
                  activeOpacity={0.85}
                >
                  {watering ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <>
                      <View className="bg-white/20 p-3 rounded-full mb-2">
                        <Ionicons name="water" size={24} color="white" />
                      </View>
                      <Text className="text-white font-semibold text-sm text-center">
                        Water Plant
                      </Text>
                    </>
                  )}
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
                  onPress={handleFertilizePlant}
                  disabled={fertilizing}
                  activeOpacity={0.85}
                >
                  {fertilizing ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <>
                      <View className="bg-white/20 p-3 rounded-full mb-2">
                        <Ionicons name="leaf" size={24} color="white" />
                      </View>
                      <Text className="text-white font-semibold text-sm text-center">
                        Fertilize Plant
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Health Status Card */}
        <View className="mx-6 mt-4">
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-4">
              <View className="flex-row items-center mb-3">
                <Ionicons
                  name={getHealthStatusIcon(plant?.healthStatus || "")}
                  size={18}
                  color={getHealthStatusColor(plant?.healthStatus || "")}
                />
                <Text
                  className="text-base font-semibold ml-2"
                  style={{ color: colors.text }}
                >
                  Health Status
                </Text>
              </View>

              <View className="flex-row items-center mb-2">
                <View
                  className="w-3 h-3 rounded-full mr-2"
                  style={{
                    backgroundColor: getHealthStatusColor(
                      plant?.healthStatus || ""
                    ),
                  }}
                />
                <Text
                  className="text-base font-medium"
                  style={{
                    color: getHealthStatusColor(plant?.healthStatus || ""),
                  }}
                >
                  {plant?.healthStatus === "healthy"
                    ? "Healthy"
                    : plant?.healthStatus === "needs-care"
                    ? "Needs Care"
                    : "Sick"}
                </Text>
              </View>

              {plant?.description && (
                <Text
                  className="text-sm mt-2"
                  style={{ color: colors.textSecondary }}
                >
                  {plant.description}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Care Schedule Card */}
        <View className="mx-6 mt-4">
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-4">
              <View className="flex-row items-center mb-3">
                <Ionicons name="calendar" size={18} color={colors.primary} />
                <Text
                  className="text-base font-semibold ml-2"
                  style={{ color: colors.text }}
                >
                  Care Schedule
                </Text>
              </View>

              <View className="space-y-4">
                {/* Watering Schedule */}
                <View>
                  <View className="flex-row items-center mb-2">
                    <Ionicons name="water" size={16} color={colors.primary} />
                    <Text
                      className="text-sm font-semibold ml-2"
                      style={{ color: colors.text }}
                    >
                      Watering Schedule
                    </Text>
                  </View>
                  <Text className="text-base" style={{ color: colors.text }}>
                    Every {plant?.wateringFrequency} days
                  </Text>
                  <Text
                    className="text-sm mt-1"
                    style={{ color: colors.textSecondary }}
                  >
                    Next: {getDaysUntil(plant?.nextWatering || "")}
                  </Text>
                  <Text
                    className="text-sm"
                    style={{ color: colors.textSecondary }}
                  >
                    Last: {formatDate(plant?.lastWatered || "")}
                  </Text>
                </View>

                {/* Fertilizing Schedule */}
                {plant?.fertilizingFrequency && (
                  <View>
                    <View className="flex-row items-center mb-2">
                      <Ionicons name="leaf" size={16} color={colors.success} />
                      <Text
                        className="text-sm font-semibold ml-2"
                        style={{ color: colors.text }}
                      >
                        Fertilizing Schedule
                      </Text>
                    </View>
                    <Text className="text-base" style={{ color: colors.text }}>
                      Every {plant.fertilizingFrequency} days
                    </Text>
                    {plant.nextFertilizing && (
                      <Text
                        className="text-sm mt-1"
                        style={{ color: colors.textSecondary }}
                      >
                        Next: {getDaysUntil(plant.nextFertilizing)}
                      </Text>
                    )}
                    {plant.lastFertilized && (
                      <Text
                        className="text-sm"
                        style={{ color: colors.textSecondary }}
                      >
                        Last: {formatDate(plant.lastFertilized)}
                      </Text>
                    )}
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Care Instructions Card */}
        {plant?.careInstructions && (
          <View className="mx-6 mt-4">
            <View
              className="rounded-2xl shadow-sm border overflow-hidden"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
              }}
            >
              <View className="px-4 py-4">
                <View className="flex-row items-center mb-3">
                  <Ionicons
                    name="information"
                    size={18}
                    color={colors.primary}
                  />
                  <Text
                    className="text-base font-semibold ml-2"
                    style={{ color: colors.text }}
                  >
                    Care Instructions
                  </Text>
                </View>

                <View className="space-y-4">
                  <View className="flex-row items-center">
                    <View className="w-24">
                      <Text
                        className="text-sm font-semibold"
                        style={{ color: colors.textSecondary }}
                      >
                        💧 Watering
                      </Text>
                    </View>
                    <Text
                      className="text-base flex-1"
                      style={{ color: colors.text }}
                    >
                      {plant.careInstructions.watering}
                    </Text>
                  </View>

                  <View className="flex-row items-center">
                    <View className="w-24">
                      <Text
                        className="text-sm font-semibold"
                        style={{ color: colors.textSecondary }}
                      >
                        ☀️ Light
                      </Text>
                    </View>
                    <Text
                      className="text-base flex-1"
                      style={{ color: colors.text }}
                    >
                      {plant.careInstructions.light}
                    </Text>
                  </View>

                  <View className="flex-row items-center">
                    <View className="w-24">
                      <Text
                        className="text-sm font-semibold"
                        style={{ color: colors.textSecondary }}
                      >
                        🌡️ Temperature
                      </Text>
                    </View>
                    <Text
                      className="text-base flex-1"
                      style={{ color: colors.text }}
                    >
                      {plant.careInstructions.temperature}
                    </Text>
                  </View>

                  <View className="flex-row items-center">
                    <View className="w-24">
                      <Text
                        className="text-sm font-semibold"
                        style={{ color: colors.textSecondary }}
                      >
                        💨 Humidity
                      </Text>
                    </View>
                    <Text
                      className="text-base flex-1"
                      style={{ color: colors.text }}
                    >
                      {plant.careInstructions.humidity}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Plant Information Card */}
        <View className="mx-6 mt-4 mb-8">
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-4">
              <View className="flex-row items-center mb-3">
                <Ionicons name="leaf" size={18} color={colors.primary} />
                <Text
                  className="text-base font-semibold ml-2"
                  style={{ color: colors.text }}
                >
                  Plant Information
                </Text>
              </View>

              <View className="space-y-4">
                <View className="flex-row items-center">
                  <View className="w-24">
                    <Text
                      className="text-sm font-semibold"
                      style={{ color: colors.textSecondary }}
                    >
                      Category
                    </Text>
                  </View>
                  <View
                    className="px-3 py-1 rounded-full"
                    style={{ backgroundColor: colors.primaryLight }}
                  >
                    <Text
                      className="text-sm font-medium"
                      style={{ color: colors.primary }}
                    >
                      {plant?.category || "Indoor"}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center">
                  <View className="w-24">
                    <Text
                      className="text-sm font-semibold"
                      style={{ color: colors.textSecondary }}
                    >
                      Location
                    </Text>
                  </View>
                  <Text
                    className="text-base flex-1"
                    style={{ color: colors.text }}
                  >
                    {plant?.location}
                  </Text>
                </View>

                <View className="flex-row items-center">
                  <View className="w-24">
                    <Text
                      className="text-sm font-semibold"
                      style={{ color: colors.textSecondary }}
                    >
                      Species
                    </Text>
                  </View>
                  <Text
                    className="text-base flex-1"
                    style={{ color: colors.text }}
                  >
                    {plant?.species}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Edit Plant Modal */}
      <Modal
        visible={editModalVisible}
        transparent={false}
        animationType="slide"
        onRequestClose={handleCloseEditModal}
        statusBarTranslucent={true}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
          {/* Header */}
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
                  <TouchableOpacity
                    onPress={handleCloseEditModal}
                    className="p-2 rounded-full mr-3"
                    style={{ backgroundColor: colors.surfaceSecondary }}
                  >
                    <Ionicons name="close" size={20} color={colors.text} />
                  </TouchableOpacity>
                  <View className="flex-1">
                    <Text
                      className="text-base font-semibold"
                      style={{ color: colors.text }}
                    >
                      Edit Plant
                    </Text>
                    <Text
                      className="text-xs mt-0.5"
                      style={{ color: colors.textSecondary }}
                    >
                      Update plant details and care instructions
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Content */}
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
          >
            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 100 }}
            >
              {/* Basic Information Card */}
              <View className="mx-6 mt-4">
                <View
                  className="rounded-2xl shadow-sm border overflow-hidden"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  }}
                >
                  <View className="px-4 py-4">
                    <View className="flex-row items-center mb-3">
                      <Ionicons
                        name="information"
                        size={18}
                        color={colors.primary}
                      />
                      <Text
                        className="text-base font-semibold ml-2"
                        style={{ color: colors.text }}
                      >
                        Basic Information
                      </Text>
                    </View>

                    {renderFormField(
                      "Plant Name *",
                      formData.name,
                      (text) => setFormData({ ...formData, name: text }),
                      "Enter plant name"
                    )}

                    {renderFormField(
                      "Species *",
                      formData.species,
                      (text) => setFormData({ ...formData, species: text }),
                      "Enter plant species"
                    )}

                    {/* Category Selection */}
                    <View className="mb-4">
                      <Text
                        className="text-sm font-semibold mb-2"
                        style={{ color: colors.text }}
                      >
                        Category *
                      </Text>
                      <View className="flex-row flex-wrap -m-1">
                        {[
                          "Indoor",
                          "Outdoor",
                          "Succulent",
                          "Herb",
                          "Flower",
                          "Tree",
                          "Other",
                        ].map((cat) => (
                          <TouchableOpacity
                            key={cat}
                            onPress={() =>
                              setFormData({ ...formData, category: cat as any })
                            }
                            className={`m-1 px-4 py-2 rounded-full border ${
                              formData.category === cat ? "border-2" : "border"
                            }`}
                            style={{
                              backgroundColor:
                                formData.category === cat
                                  ? colors.primaryLight
                                  : colors.surfaceSecondary,
                              borderColor:
                                formData.category === cat
                                  ? colors.primary
                                  : colors.border,
                            }}
                          >
                            <Text
                              style={{
                                color:
                                  formData.category === cat
                                    ? colors.primary
                                    : colors.textSecondary,
                                fontWeight:
                                  formData.category === cat ? "600" : "normal",
                              }}
                            >
                              {cat}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>

                    {renderFormField(
                      "Location",
                      formData.location,
                      (text) => setFormData({ ...formData, location: text }),
                      "e.g., Living room, Garden, Balcony"
                    )}

                    {renderFormField(
                      "Description",
                      formData.description,
                      (text) => setFormData({ ...formData, description: text }),
                      "Add a description about your plant",
                      true
                    )}
                  </View>
                </View>
              </View>

              {/* Care Schedule Card */}
              <View className="mx-6 mt-4">
                <View
                  className="rounded-2xl shadow-sm border overflow-hidden"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  }}
                >
                  <View className="px-4 py-4">
                    <View className="flex-row items-center mb-3">
                      <Ionicons
                        name="calendar"
                        size={18}
                        color={colors.primary}
                      />
                      <Text
                        className="text-base font-semibold ml-2"
                        style={{ color: colors.text }}
                      >
                        Care Schedule
                      </Text>
                    </View>

                    <View className="flex-row space-x-3">
                      <View className="flex-1">
                        {renderFormField(
                          "Watering (days)",
                          formData.wateringFrequency,
                          (text) =>
                            setFormData({
                              ...formData,
                              wateringFrequency: text,
                            }),
                          "7",
                          false,
                          "numeric"
                        )}
                      </View>
                      <View className="flex-1">
                        {renderFormField(
                          "Fertilizing (days)",
                          formData.fertilizingFrequency,
                          (text) =>
                            setFormData({
                              ...formData,
                              fertilizingFrequency: text,
                            }),
                          "30",
                          false,
                          "numeric"
                        )}
                      </View>
                    </View>
                  </View>
                </View>
              </View>

              {/* Care Instructions Card */}
              <View className="mx-6 mt-4">
                <View
                  className="rounded-2xl shadow-sm border overflow-hidden"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  }}
                >
                  <View className="px-4 py-4">
                    <View className="flex-row items-center mb-3">
                      <Ionicons name="water" size={18} color={colors.primary} />
                      <Text
                        className="text-base font-semibold ml-2"
                        style={{ color: colors.text }}
                      >
                        Care Instructions
                      </Text>
                    </View>

                    {renderFormField(
                      "Watering Instructions",
                      formData.careInstructions.watering,
                      (text) =>
                        setFormData({
                          ...formData,
                          careInstructions: {
                            ...formData.careInstructions,
                            watering: text,
                          },
                        }),
                      "How often and how much to water",
                      true
                    )}

                    {renderFormField(
                      "Light Requirements",
                      formData.careInstructions.light,
                      (text) =>
                        setFormData({
                          ...formData,
                          careInstructions: {
                            ...formData.careInstructions,
                            light: text,
                          },
                        }),
                      "Light conditions needed",
                      true
                    )}

                    {renderFormField(
                      "Temperature",
                      formData.careInstructions.temperature,
                      (text) =>
                        setFormData({
                          ...formData,
                          careInstructions: {
                            ...formData.careInstructions,
                            temperature: text,
                          },
                        }),
                      "Optimal temperature range",
                      true
                    )}

                    {renderFormField(
                      "Humidity",
                      formData.careInstructions.humidity,
                      (text) =>
                        setFormData({
                          ...formData,
                          careInstructions: {
                            ...formData.careInstructions,
                            humidity: text,
                          },
                        }),
                      "Humidity requirements",
                      true
                    )}
                  </View>
                </View>
              </View>

              {/* Notes Card */}
              <View className="mx-6 mt-4 mb-8">
                <View
                  className="rounded-2xl shadow-sm border overflow-hidden"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  }}
                >
                  <View className="px-4 py-4">
                    <View className="flex-row items-center mb-3">
                      <Ionicons
                        name="document-text"
                        size={18}
                        color={colors.primary}
                      />
                      <Text
                        className="text-base font-semibold ml-2"
                        style={{ color: colors.text }}
                      >
                        Notes
                      </Text>
                    </View>

                    {renderFormField(
                      "Notes",
                      formData.notes,
                      (text) => setFormData({ ...formData, notes: text }),
                      "Add any additional notes about your plant",
                      true
                    )}
                  </View>
                </View>
              </View>
            </ScrollView>

            {/* Fixed Action Buttons */}
            <View
              className="p-6 border-t"
              style={{
                borderTopColor: colors.border,
                backgroundColor: colors.background,
              }}
            >
              <View className="flex-row space-x-4">
                <TouchableOpacity
                  onPress={handleCloseEditModal}
                  className="flex-1 py-4 rounded-2xl border-2"
                  style={{
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                  }}
                  activeOpacity={0.7}
                >
                  <Text
                    className="text-center font-bold text-base"
                    style={{ color: colors.text }}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleSavePlant}
                  disabled={editLoading}
                  className="flex-1 py-4 rounded-2xl"
                  style={{
                    backgroundColor: editLoading
                      ? colors.textMuted
                      : colors.primary,
                    shadowColor: colors.primary,
                    shadowOffset: {
                      width: 0,
                      height: 2,
                    },
                    shadowOpacity: 0.25,
                    shadowRadius: 3.84,
                    elevation: 5,
                  }}
                  activeOpacity={0.8}
                >
                  {editLoading ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Text className="text-center font-bold text-base text-white">
                      Save Changes
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
