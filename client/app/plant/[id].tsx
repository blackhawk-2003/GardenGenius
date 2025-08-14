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
  Animated,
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
  }, [id, user]);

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
        {/* Plant Image */}
        <View className="p-4">
          <View
            className="w-full h-64 rounded-2xl items-center justify-center mb-6"
            style={{ backgroundColor: colors.surfaceSecondary }}
          >
            {plant.imageUrl ? (
              <Image
                source={{ uri: plant.imageUrl }}
                className="w-full h-64 rounded-2xl"
                resizeMode="cover"
              />
            ) : (
              <View className="items-center">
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

          {/* Health Status */}
          <View
            className="p-4 rounded-xl mb-6"
            style={{ backgroundColor: colors.surface }}
          >
            <View className="flex-row items-center justify-between mb-3">
              <Text
                className="text-lg font-bold"
                style={{ color: colors.text }}
              >
                Health Status
              </Text>
              <View className="flex-row items-center">
                <Ionicons
                  name={getHealthStatusIcon(plant.healthStatus)}
                  size={20}
                  color={getHealthStatusColor(plant.healthStatus)}
                />
                <Text
                  className="ml-2 font-semibold capitalize"
                  style={{ color: getHealthStatusColor(plant.healthStatus) }}
                >
                  {plant.healthStatus.replace("-", " ")}
                </Text>
              </View>
            </View>

            {plant.description && (
              <Text className="text-sm" style={{ color: colors.textSecondary }}>
                {plant.description}
              </Text>
            )}
          </View>

          {/* Care Schedule */}
          <View
            className="p-4 rounded-xl mb-6"
            style={{ backgroundColor: colors.surface }}
          >
            <Text
              className="text-lg font-bold mb-4"
              style={{ color: colors.text }}
            >
              Care Schedule
            </Text>

            <View className="space-y-4">
              {/* Watering */}
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1">
                  <View
                    className="w-12 h-12 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: colors.primaryLight }}
                  >
                    <Ionicons name="water" size={24} color={colors.primary} />
                  </View>
                  <View className="flex-1">
                    <Text
                      className="font-semibold"
                      style={{ color: colors.text }}
                    >
                      Watering
                    </Text>
                    <Text
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      Next: {getDaysUntil(plant.nextWatering)}
                    </Text>
                    <Text
                      className="text-xs"
                      style={{ color: colors.textMuted }}
                    >
                      Last: {formatDate(plant.lastWatered)}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={handleWaterPlant}
                  disabled={watering}
                  className="px-4 py-2 rounded-lg"
                  style={{
                    backgroundColor: watering
                      ? colors.textMuted
                      : colors.primary,
                  }}
                >
                  {watering ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Text className="text-white font-semibold">Water</Text>
                  )}
                </TouchableOpacity>
              </View>

              {/* Fertilizing */}
              {plant.nextFertilizing && (
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1">
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mr-3"
                      style={{ backgroundColor: colors.warning + "20" }}
                    >
                      <Ionicons name="leaf" size={24} color={colors.warning} />
                    </View>
                    <View className="flex-1">
                      <Text
                        className="font-semibold"
                        style={{ color: colors.text }}
                      >
                        Fertilizing
                      </Text>
                      <Text
                        className="text-sm"
                        style={{ color: colors.textSecondary }}
                      >
                        Next: {getDaysUntil(plant.nextFertilizing)}
                      </Text>
                      {plant.lastFertilized && (
                        <Text
                          className="text-xs"
                          style={{ color: colors.textMuted }}
                        >
                          Last: {formatDate(plant.lastFertilized)}
                        </Text>
                      )}
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={handleFertilizePlant}
                    disabled={fertilizing}
                    className="px-4 py-2 rounded-lg"
                    style={{
                      backgroundColor: fertilizing
                        ? colors.textMuted
                        : colors.warning,
                    }}
                  >
                    {fertilizing ? (
                      <ActivityIndicator color="white" size="small" />
                    ) : (
                      <Text className="text-white font-semibold">
                        Fertilize
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>

          {/* Care Instructions */}
          {plant.careInstructions && (
            <View
              className="p-4 rounded-xl mb-6"
              style={{ backgroundColor: colors.surface }}
            >
              <Text
                className="text-lg font-bold mb-4"
                style={{ color: colors.text }}
              >
                Care Instructions
              </Text>

              <View className="space-y-3">
                <View className="flex-row items-start">
                  <Ionicons
                    name="water"
                    size={16}
                    color={colors.primary}
                    style={{ marginTop: 2, marginRight: 8 }}
                  />
                  <View className="flex-1">
                    <Text
                      className="font-semibold text-sm"
                      style={{ color: colors.text }}
                    >
                      Watering
                    </Text>
                    <Text
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      {plant.careInstructions.watering}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-start">
                  <Ionicons
                    name="sunny"
                    size={16}
                    color={colors.warning}
                    style={{ marginTop: 2, marginRight: 8 }}
                  />
                  <View className="flex-1">
                    <Text
                      className="font-semibold text-sm"
                      style={{ color: colors.text }}
                    >
                      Light
                    </Text>
                    <Text
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      {plant.careInstructions.light}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-start">
                  <Ionicons
                    name="thermometer"
                    size={16}
                    color={colors.error}
                    style={{ marginTop: 2, marginRight: 8 }}
                  />
                  <View className="flex-1">
                    <Text
                      className="font-semibold text-sm"
                      style={{ color: colors.text }}
                    >
                      Temperature
                    </Text>
                    <Text
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      {plant.careInstructions.temperature}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-start">
                  <Ionicons
                    name="cloud"
                    size={16}
                    color={colors.textSecondary}
                    style={{ marginTop: 2, marginRight: 8 }}
                  />
                  <View className="flex-1">
                    <Text
                      className="font-semibold text-sm"
                      style={{ color: colors.text }}
                    >
                      Humidity
                    </Text>
                    <Text
                      className="text-sm"
                      style={{ color: colors.textSecondary }}
                    >
                      {plant.careInstructions.humidity}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Plant Info */}
          <View
            className="p-4 rounded-xl mb-6"
            style={{ backgroundColor: colors.surface }}
          >
            <Text
              className="text-lg font-bold mb-4"
              style={{ color: colors.text }}
            >
              Plant Information
            </Text>

            <View className="space-y-3">
              <View className="flex-row items-center">
                <Ionicons
                  name="location"
                  size={16}
                  color={colors.textSecondary}
                  style={{ marginRight: 8 }}
                />
                <Text
                  className="text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  Location: {plant.location}
                </Text>
              </View>

              <View className="flex-row items-center">
                <Ionicons
                  name="leaf"
                  size={16}
                  color={colors.textSecondary}
                  style={{ marginRight: 8 }}
                />
                <Text
                  className="text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  Species: {plant.species}
                </Text>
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
            className="flex-row items-center justify-between p-4 border-b"
            style={{ borderBottomColor: colors.border }}
          >
            <TouchableOpacity
              onPress={handleCloseEditModal}
              className="p-2 rounded-full"
              style={{ backgroundColor: colors.surfaceSecondary }}
            >
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
            <Text className="text-xl font-bold" style={{ color: colors.text }}>
              Edit Plant
            </Text>
            <View style={{ width: 40 }} />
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
              {/* Form Content */}
              <View className="p-6">
                {/* Basic Information */}
                <View className="mb-6">
                  <Text
                    className="text-lg font-bold mb-4"
                    style={{ color: colors.text }}
                  >
                    Basic Information
                  </Text>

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

                {/* Care Schedule */}
                <View className="mb-6">
                  <Text
                    className="text-lg font-bold mb-4"
                    style={{ color: colors.text }}
                  >
                    Care Schedule
                  </Text>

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

                {/* Care Instructions */}
                <View className="mb-6">
                  <Text
                    className="text-lg font-bold mb-4"
                    style={{ color: colors.text }}
                  >
                    Care Instructions
                  </Text>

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

                {/* Notes */}
                <View className="mb-8">
                  {renderFormField(
                    "Notes",
                    formData.notes,
                    (text) => setFormData({ ...formData, notes: text }),
                    "Add any additional notes about your plant",
                    true
                  )}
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
