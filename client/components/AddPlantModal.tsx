import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import api from "../services/api";

interface PlantFormData {
  name: string;
  species: string;
  location: string;
  wateringFrequency: string;
  fertilizingFrequency: string;
  notes: string;
  imageUrl: string;
}

interface ValidationErrors {
  name?: string;
  species?: string;
  location?: string;
  wateringFrequency?: string;
  fertilizingFrequency?: string;
}

interface AddPlantModalProps {
  visible: boolean;
  onClose: () => void;
  onPlantAdded: () => void;
}

export const AddPlantModal: React.FC<AddPlantModalProps> = ({
  visible,
  onClose,
  onPlantAdded,
}) => {
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [formData, setFormData] = useState<PlantFormData>({
    name: "",
    species: "",
    location: "",
    wateringFrequency: "7",
    fertilizingFrequency: "30",
    notes: "",
    imageUrl: "",
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isFocused, setIsFocused] = useState({
    name: false,
    species: false,
    location: false,
    wateringFrequency: false,
    fertilizingFrequency: false,
    notes: false,
  });

  // Validation functions
  const validateName = (name: string): string | undefined => {
    if (!name.trim()) return "Plant name is required";
    if (name.trim().length < 2) return "Name must be at least 2 characters";
    if (name.trim().length > 50) return "Name must be less than 50 characters";
    return undefined;
  };

  const validateSpecies = (species: string): string | undefined => {
    if (!species.trim()) return "Species is required";
    if (species.trim().length < 2)
      return "Species must be at least 2 characters";
    return undefined;
  };

  const validateLocation = (location: string): string | undefined => {
    if (!location.trim()) return "Location is required";
    return undefined;
  };

  const validateFrequency = (
    frequency: string,
    type: string
  ): string | undefined => {
    if (!frequency) return `${type} frequency is required`;
    const num = parseInt(frequency);
    if (isNaN(num) || num < 1)
      return `${type} frequency must be at least 1 day`;
    if (num > 365) return `${type} frequency cannot exceed 365 days`;
    return undefined;
  };

  const validateForm = (): boolean => {
    const nameError = validateName(formData.name);
    const speciesError = validateSpecies(formData.species);
    const locationError = validateLocation(formData.location);
    const wateringError = validateFrequency(
      formData.wateringFrequency,
      "Watering"
    );
    const fertilizingError = validateFrequency(
      formData.fertilizingFrequency,
      "Fertilizing"
    );

    setErrors({
      name: nameError,
      species: speciesError,
      location: locationError,
      wateringFrequency: wateringError,
      fertilizingFrequency: fertilizingError,
    });

    return (
      !nameError &&
      !speciesError &&
      !locationError &&
      !wateringError &&
      !fertilizingError
    );
  };

  const handleInputFocus = (field: keyof typeof isFocused) => {
    setIsFocused({ ...isFocused, [field]: true });
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  const handleInputBlur = (field: keyof typeof isFocused) => {
    setIsFocused({ ...isFocused, [field]: false });
    if (field === "name") {
      const error = validateName(formData.name);
      setErrors({ ...errors, name: error });
    } else if (field === "species") {
      const error = validateSpecies(formData.species);
      setErrors({ ...errors, species: error });
    } else if (field === "location") {
      const error = validateLocation(formData.location);
      setErrors({ ...errors, location: error });
    } else if (field === "wateringFrequency") {
      const error = validateFrequency(formData.wateringFrequency, "Watering");
      setErrors({ ...errors, wateringFrequency: error });
    } else if (field === "fertilizingFrequency") {
      const error = validateFrequency(
        formData.fertilizingFrequency,
        "Fertilizing"
      );
      setErrors({ ...errors, fertilizingFrequency: error });
    }
  };

  const handleInputChange = (field: keyof PlantFormData, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const pickImage = async () => {
    try {
      setImageLoading(true);

      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Please grant camera roll permissions to add plant photos."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setFormData({ ...formData, imageUrl: imageUri });
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to pick image. Please try again.");
    } finally {
      setImageLoading(false);
    }
  };

  const takePhoto = async () => {
    try {
      setImageLoading(true);

      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Please grant camera permissions to take plant photos."
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        setFormData({ ...formData, imageUrl: imageUri });
      }
    } catch (error) {
      console.error("Error taking photo:", error);
      Alert.alert("Error", "Failed to take photo. Please try again.");
    } finally {
      setImageLoading(false);
    }
  };

  const handleAddPlant = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const plantData = {
        name: formData.name.trim(),
        species: formData.species.trim(),
        location: formData.location.trim(),
        wateringFrequency: parseInt(formData.wateringFrequency),
        fertilizingFrequency: parseInt(formData.fertilizingFrequency),
        notes: formData.notes.trim(),
        imageUrl: formData.imageUrl,
      };

      const response = await api.createPlant(plantData);

      if (response.success) {
        Alert.alert("Success!", "Plant added successfully!", [
          {
            text: "OK",
            onPress: () => {
              resetForm();
              onPlantAdded();
              onClose();
            },
          },
        ]);
      } else {
        Alert.alert(
          "Error",
          response.error || "Failed to add plant. Please try again."
        );
      }
    } catch (error) {
      console.error("Error adding plant:", error);
      Alert.alert("Error", "Failed to add plant. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      species: "",
      location: "",
      wateringFrequency: "7",
      fertilizingFrequency: "30",
      notes: "",
      imageUrl: "",
    });
    setErrors({});
    setIsFocused({
      name: false,
      species: false,
      location: false,
      wateringFrequency: false,
      fertilizingFrequency: false,
      notes: false,
    });
  };

  const handleClose = () => {
    if (
      formData.name ||
      formData.species ||
      formData.location ||
      formData.imageUrl
    ) {
      Alert.alert(
        "Cancel",
        "Are you sure you want to cancel? All entered data will be lost.",
        [
          { text: "Continue Editing", style: "cancel" },
          {
            text: "Cancel",
            style: "destructive",
            onPress: () => {
              resetForm();
              onClose();
            },
          },
        ]
      );
    } else {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="bg-white p-4 border-b border-gray-200 flex-row items-center justify-between">
          <TouchableOpacity onPress={handleClose} className="p-2">
            <Ionicons name="close" size={24} color="#6b7280" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-800">Add New Plant</Text>
          <TouchableOpacity
            onPress={handleAddPlant}
            disabled={loading}
            className={`px-4 py-2 rounded-lg ${
              loading ? "bg-gray-300" : "bg-green-600"
            }`}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text className="text-white font-semibold">Save</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-6 space-y-6">
          {/* Plant Image */}
          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-3">
              Plant Photo
            </Text>
            <View className="space-y-3">
              {formData.imageUrl ? (
                <View className="relative">
                  <Image
                    source={{ uri: formData.imageUrl }}
                    className="w-full h-48 rounded-xl"
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    onPress={() => setFormData({ ...formData, imageUrl: "" })}
                    className="absolute top-2 right-2 bg-red-500 rounded-full p-2"
                  >
                    <Ionicons name="close" size={16} color="white" />
                  </TouchableOpacity>
                </View>
              ) : (
                <View className="border-2 border-dashed border-gray-300 rounded-xl p-8 items-center">
                  <Ionicons name="camera" size={48} color="#9ca3af" />
                  <Text className="text-gray-500 mt-2 text-center">
                    Add a photo of your plant
                  </Text>
                </View>
              )}

              <View className="flex-row space-x-3">
                <TouchableOpacity
                  onPress={pickImage}
                  disabled={imageLoading}
                  className="flex-1 bg-blue-500 p-3 rounded-lg items-center"
                >
                  {imageLoading ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <>
                      <Ionicons name="images" size={20} color="white" />
                      <Text className="text-white font-semibold mt-1">
                        Gallery
                      </Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={takePhoto}
                  disabled={imageLoading}
                  className="flex-1 bg-green-500 p-3 rounded-lg items-center"
                >
                  {imageLoading ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <>
                      <Ionicons name="camera" size={20} color="white" />
                      <Text className="text-white font-semibold mt-1">
                        Camera
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Plant Name */}
          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-3">
              Plant Name *
            </Text>
            <View
              className={`bg-white p-4 rounded-xl border-2 shadow-sm ${
                isFocused.name
                  ? "border-green-500 bg-green-50"
                  : errors.name
                  ? "border-red-500 bg-red-50"
                  : "border-gray-200"
              }`}
            >
              <View className="flex-row items-center">
                <Ionicons
                  name="leaf-outline"
                  size={20}
                  color={isFocused.name ? "#22c55e" : "#6b7280"}
                  style={{ marginRight: 12 }}
                />
                <TextInput
                  className="flex-1 text-gray-800 text-lg"
                  value={formData.name}
                  onChangeText={(value) => handleInputChange("name", value)}
                  placeholder="Enter plant name"
                  placeholderTextColor="#9ca3af"
                  onFocus={() => handleInputFocus("name")}
                  onBlur={() => handleInputBlur("name")}
                />
              </View>
            </View>
            {errors.name && (
              <Text className="text-red-500 text-sm mt-2 ml-1">
                {errors.name}
              </Text>
            )}
          </View>

          {/* Species */}
          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-3">
              Species *
            </Text>
            <View
              className={`bg-white p-4 rounded-xl border-2 shadow-sm ${
                isFocused.species
                  ? "border-green-500 bg-green-50"
                  : errors.species
                  ? "border-red-500 bg-red-50"
                  : "border-gray-200"
              }`}
            >
              <View className="flex-row items-center">
                <Ionicons
                  name="flower-outline"
                  size={20}
                  color={isFocused.species ? "#22c55e" : "#6b7280"}
                  style={{ marginRight: 12 }}
                />
                <TextInput
                  className="flex-1 text-gray-800 text-lg"
                  value={formData.species}
                  onChangeText={(value) => handleInputChange("species", value)}
                  placeholder="Enter species (e.g., Monstera deliciosa)"
                  placeholderTextColor="#9ca3af"
                  onFocus={() => handleInputFocus("species")}
                  onBlur={() => handleInputBlur("species")}
                />
              </View>
            </View>
            {errors.species && (
              <Text className="text-red-500 text-sm mt-2 ml-1">
                {errors.species}
              </Text>
            )}
          </View>

          {/* Location */}
          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-3">
              Location *
            </Text>
            <View
              className={`bg-white p-4 rounded-xl border-2 shadow-sm ${
                isFocused.location
                  ? "border-green-500 bg-green-50"
                  : errors.location
                  ? "border-red-500 bg-red-50"
                  : "border-gray-200"
              }`}
            >
              <View className="flex-row items-center">
                <Ionicons
                  name="location-outline"
                  size={20}
                  color={isFocused.location ? "#22c55e" : "#6b7280"}
                  style={{ marginRight: 12 }}
                />
                <TextInput
                  className="flex-1 text-gray-800 text-lg"
                  value={formData.location}
                  onChangeText={(value) => handleInputChange("location", value)}
                  placeholder="Where is your plant located?"
                  placeholderTextColor="#9ca3af"
                  onFocus={() => handleInputFocus("location")}
                  onBlur={() => handleInputBlur("location")}
                />
              </View>
            </View>
            {errors.location && (
              <Text className="text-red-500 text-sm mt-2 ml-1">
                {errors.location}
              </Text>
            )}
          </View>

          {/* Care Schedule */}
          <View>
            <Text className="text-lg font-semibold text-gray-800 mb-4">
              Care Schedule
            </Text>

            {/* Watering Frequency */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-gray-700 mb-3">
                Watering Frequency (days) *
              </Text>
              <View
                className={`bg-white p-4 rounded-xl border-2 shadow-sm ${
                  isFocused.wateringFrequency
                    ? "border-green-500 bg-green-50"
                    : errors.wateringFrequency
                    ? "border-red-500 bg-red-50"
                    : "border-gray-200"
                }`}
              >
                <View className="flex-row items-center">
                  <Ionicons
                    name="water-outline"
                    size={20}
                    color={isFocused.wateringFrequency ? "#22c55e" : "#6b7280"}
                    style={{ marginRight: 12 }}
                  />
                  <TextInput
                    className="flex-1 text-gray-800 text-lg"
                    value={formData.wateringFrequency}
                    onChangeText={(value) =>
                      handleInputChange("wateringFrequency", value)
                    }
                    placeholder="7"
                    placeholderTextColor="#9ca3af"
                    keyboardType="numeric"
                    onFocus={() => handleInputFocus("wateringFrequency")}
                    onBlur={() => handleInputBlur("wateringFrequency")}
                  />
                  <Text className="text-gray-500">days</Text>
                </View>
              </View>
              {errors.wateringFrequency && (
                <Text className="text-red-500 text-sm mt-2 ml-1">
                  {errors.wateringFrequency}
                </Text>
              )}
            </View>

            {/* Fertilizing Frequency */}
            <View>
              <Text className="text-sm font-semibold text-gray-700 mb-3">
                Fertilizing Frequency (days) *
              </Text>
              <View
                className={`bg-white p-4 rounded-xl border-2 shadow-sm ${
                  isFocused.fertilizingFrequency
                    ? "border-green-500 bg-green-50"
                    : errors.fertilizingFrequency
                    ? "border-red-500 bg-red-50"
                    : "border-gray-200"
                }`}
              >
                <View className="flex-row items-center">
                  <Ionicons
                    name="nutrition-outline"
                    size={20}
                    color={
                      isFocused.fertilizingFrequency ? "#22c55e" : "#6b7280"
                    }
                    style={{ marginRight: 12 }}
                  />
                  <TextInput
                    className="flex-1 text-gray-800 text-lg"
                    value={formData.fertilizingFrequency}
                    onChangeText={(value) =>
                      handleInputChange("fertilizingFrequency", value)
                    }
                    placeholder="30"
                    placeholderTextColor="#9ca3af"
                    keyboardType="numeric"
                    onFocus={() => handleInputFocus("fertilizingFrequency")}
                    onBlur={() => handleInputBlur("fertilizingFrequency")}
                  />
                  <Text className="text-gray-500">days</Text>
                </View>
              </View>
              {errors.fertilizingFrequency && (
                <Text className="text-red-500 text-sm mt-2 ml-1">
                  {errors.fertilizingFrequency}
                </Text>
              )}
            </View>
          </View>

          {/* Notes */}
          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-3">
              Notes (Optional)
            </Text>
            <View
              className={`bg-white p-4 rounded-xl border-2 shadow-sm ${
                isFocused.notes
                  ? "border-green-500 bg-green-50"
                  : "border-gray-200"
              }`}
            >
              <View className="flex-row items-start">
                <Ionicons
                  name="document-text-outline"
                  size={20}
                  color={isFocused.notes ? "#22c55e" : "#6b7280"}
                  style={{ marginRight: 12, marginTop: 2 }}
                />
                <TextInput
                  className="flex-1 text-gray-800 text-lg"
                  value={formData.notes}
                  onChangeText={(value) => handleInputChange("notes", value)}
                  placeholder="Add any special care notes..."
                  placeholderTextColor="#9ca3af"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  onFocus={() => handleInputFocus("notes")}
                  onBlur={() => handleInputBlur("notes")}
                />
              </View>
            </View>
          </View>

          {/* Quick Tips */}
          <View className="bg-blue-50 p-4 rounded-xl border border-blue-200">
            <View className="flex-row items-start">
              <Ionicons name="information-circle" size={20} color="#3b82f6" />
              <View className="ml-3 flex-1">
                <Text className="text-blue-800 font-semibold mb-2">
                  Quick Tips
                </Text>
                <Text className="text-blue-700 text-sm">
                  • Most indoor plants need water every 7-14 days{"\n"}•
                  Fertilize during growing season (spring/summer){"\n"}• Keep
                  notes about your plant's specific needs{"\n"}• Photos help
                  track growth and health
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};
