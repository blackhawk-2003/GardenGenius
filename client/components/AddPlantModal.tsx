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
import { useThemeStore } from "../stores/themeStore";
import { useAuthStore } from "../stores/authStore";

interface PlantFormData {
  name: string;
  species: string;
  location: string;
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
  imageUrl: string;
}

interface ValidationErrors {
  name?: string;
  species?: string;
  location?: string;
  wateringFrequency?: string;
  fertilizingFrequency?: string;
  notes?: string;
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
  const { colors } = useThemeStore();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [formData, setFormData] = useState<PlantFormData>({
    name: "",
    species: "",
    location: "",
    category: "Indoor",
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
        category: formData.category,
        wateringFrequency: parseInt(formData.wateringFrequency),
        fertilizingFrequency: parseInt(formData.fertilizingFrequency),
        notes: formData.notes.trim(),
        imageUrl: formData.imageUrl,
        userId: user?._id,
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
      category: "Indoor",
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
                  onPress={handleClose}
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
                    Add New Plant
                  </Text>
                  <Text
                    className="text-xs mt-0.5"
                    style={{ color: colors.textSecondary }}
                  >
                    Enter your plant's details
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={handleAddPlant}
                disabled={loading}
                className="p-2 rounded-full"
                style={{
                  backgroundColor: loading ? colors.textMuted : colors.primary,
                }}
              >
                {loading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Ionicons name="checkmark" size={20} color="white" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <ScrollView
          className="flex-1 px-4"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: 16, gap: 16 }}
        >
          {/* Plant Image Card */}
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-4">
              <View className="flex-row items-center mb-4">
                <Ionicons name="image" size={18} color={colors.primary} />
                <Text
                  className="text-base font-semibold ml-2"
                  style={{ color: colors.text }}
                >
                  Plant Photo
                </Text>
              </View>

              <View className="px-4">
                {/* Photo Container */}
                <View className="mb-3">
                  {formData.imageUrl ? (
                    <View className="relative rounded-xl overflow-hidden w-full h-48">
                      <Image
                        source={{ uri: formData.imageUrl }}
                        className="absolute inset-0 w-full h-full"
                        resizeMode="cover"
                      />
                      <TouchableOpacity
                        onPress={() =>
                          setFormData({ ...formData, imageUrl: "" })
                        }
                        className="absolute top-2 right-2 p-2 rounded-full"
                        style={{ backgroundColor: colors.error }}
                      >
                        <Ionicons name="close" size={16} color="white" />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View
                      className="rounded-xl py-12 px-8 items-center border-2 border-dashed"
                      style={{
                        borderColor: colors.border,
                        backgroundColor: colors.surfaceSecondary,
                      }}
                    >
                      <View
                        className="w-20 h-20 rounded-full items-center justify-center mb-4"
                        style={{ backgroundColor: colors.primaryLight }}
                      >
                        <Ionicons
                          name="camera"
                          size={36}
                          color={colors.primary}
                        />
                      </View>
                      <Text
                        className="text-center text-base"
                        style={{ color: colors.textSecondary }}
                      >
                        Add a photo of your plant
                      </Text>
                    </View>
                  )}
                </View>

                {/* Buttons Container */}
                <View className="flex-row mt-3">
                  <TouchableOpacity
                    onPress={pickImage}
                    disabled={imageLoading}
                    className="flex-1 py-4 rounded-2xl items-center mr-3"
                    style={{
                      backgroundColor: colors.primary,
                      opacity: imageLoading ? 0.7 : 1,
                    }}
                  >
                    {imageLoading ? (
                      <ActivityIndicator color="white" size="small" />
                    ) : (
                      <>
                        <View className="bg-white/20 p-3 rounded-full mb-2">
                          <Ionicons name="images" size={24} color="white" />
                        </View>
                        <Text className="text-white font-semibold text-base">
                          Gallery
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={takePhoto}
                    disabled={imageLoading}
                    className="flex-1 py-4 rounded-2xl items-center ml-3"
                    style={{
                      backgroundColor: colors.success,
                      opacity: imageLoading ? 0.7 : 1,
                    }}
                  >
                    {imageLoading ? (
                      <ActivityIndicator color="white" size="small" />
                    ) : (
                      <>
                        <View className="bg-white/20 p-3 rounded-full mb-2">
                          <Ionicons name="camera" size={24} color="white" />
                        </View>
                        <Text className="text-white font-semibold text-base">
                          Camera
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          {/* Basic Information Card */}
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-4">
              <View className="flex-row items-center mb-4">
                <Ionicons name="information" size={18} color={colors.primary} />
                <Text
                  className="text-base font-semibold ml-2"
                  style={{ color: colors.text }}
                >
                  Basic Information
                </Text>
              </View>

              <View className="space-y-4">
                {/* Plant Name */}
                <View>
                  <Text
                    className="text-sm font-semibold mb-2"
                    style={{ color: colors.text }}
                  >
                    Plant Name *
                  </Text>
                  <View
                    className={`p-4 rounded-xl border ${
                      isFocused.name ? "border-2" : "border"
                    }`}
                    style={{
                      backgroundColor: colors.surfaceSecondary,
                      borderColor: isFocused.name
                        ? colors.primary
                        : errors.name
                        ? colors.error
                        : colors.border,
                    }}
                  >
                    <View className="flex-row items-center">
                      <Ionicons
                        name="leaf"
                        size={20}
                        color={
                          isFocused.name ? colors.primary : colors.textSecondary
                        }
                        style={{ marginRight: 12 }}
                      />
                      <TextInput
                        className="flex-1 text-base"
                        value={formData.name}
                        onChangeText={(value) =>
                          handleInputChange("name", value)
                        }
                        placeholder="Enter plant name"
                        placeholderTextColor={colors.textMuted}
                        onFocus={() => handleInputFocus("name")}
                        onBlur={() => handleInputBlur("name")}
                        style={{ color: colors.text }}
                      />
                    </View>
                  </View>
                  {errors.name && (
                    <Text
                      className="mt-1 text-sm"
                      style={{ color: colors.error }}
                    >
                      {errors.name}
                    </Text>
                  )}
                </View>

                {/* Species */}
                <View>
                  <Text
                    className="text-sm font-semibold mb-2"
                    style={{ color: colors.text }}
                  >
                    Species *
                  </Text>
                  <View
                    className={`p-4 rounded-xl border ${
                      isFocused.species ? "border-2" : "border"
                    }`}
                    style={{
                      backgroundColor: colors.surfaceSecondary,
                      borderColor: isFocused.species
                        ? colors.primary
                        : errors.species
                        ? colors.error
                        : colors.border,
                    }}
                  >
                    <View className="flex-row items-center">
                      <Ionicons
                        name="flower"
                        size={20}
                        color={
                          isFocused.species
                            ? colors.primary
                            : colors.textSecondary
                        }
                        style={{ marginRight: 12 }}
                      />
                      <TextInput
                        className="flex-1 text-base"
                        value={formData.species}
                        onChangeText={(value) =>
                          handleInputChange("species", value)
                        }
                        placeholder="Enter species (e.g., Monstera deliciosa)"
                        placeholderTextColor={colors.textMuted}
                        onFocus={() => handleInputFocus("species")}
                        onBlur={() => handleInputBlur("species")}
                        style={{ color: colors.text }}
                      />
                    </View>
                  </View>
                  {errors.species && (
                    <Text
                      className="mt-1 text-sm"
                      style={{ color: colors.error }}
                    >
                      {errors.species}
                    </Text>
                  )}
                </View>

                {/* Category Selection */}
                <View>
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
                        onPress={() => handleInputChange("category", cat)}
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

                {/* Location */}
                <View>
                  <Text
                    className="text-sm font-semibold mb-2"
                    style={{ color: colors.text }}
                  >
                    Location *
                  </Text>
                  <View
                    className={`p-4 rounded-xl border ${
                      isFocused.location ? "border-2" : "border"
                    }`}
                    style={{
                      backgroundColor: colors.surfaceSecondary,
                      borderColor: isFocused.location
                        ? colors.primary
                        : errors.location
                        ? colors.error
                        : colors.border,
                    }}
                  >
                    <View className="flex-row items-center">
                      <Ionicons
                        name="location"
                        size={20}
                        color={
                          isFocused.location
                            ? colors.primary
                            : colors.textSecondary
                        }
                        style={{ marginRight: 12 }}
                      />
                      <TextInput
                        className="flex-1 text-base"
                        value={formData.location}
                        onChangeText={(value) =>
                          handleInputChange("location", value)
                        }
                        placeholder="Where is your plant located?"
                        placeholderTextColor={colors.textMuted}
                        onFocus={() => handleInputFocus("location")}
                        onBlur={() => handleInputBlur("location")}
                        style={{ color: colors.text }}
                      />
                    </View>
                  </View>
                  {errors.location && (
                    <Text
                      className="mt-1 text-sm"
                      style={{ color: colors.error }}
                    >
                      {errors.location}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          </View>

          {/* Care Schedule Card */}
          <View
            className="rounded-2xl shadow-sm border overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-4">
              <View className="flex-row items-center mb-4">
                <Ionicons name="calendar" size={18} color={colors.primary} />
                <Text
                  className="text-base font-semibold ml-2"
                  style={{ color: colors.text }}
                >
                  Care Schedule
                </Text>
              </View>

              <View className="space-y-4">
                {/* Watering Frequency */}
                <View>
                  <Text
                    className="text-sm font-semibold mb-2"
                    style={{ color: colors.text }}
                  >
                    Watering Frequency (days) *
                  </Text>
                  <View
                    className={`p-4 rounded-xl border ${
                      isFocused.wateringFrequency ? "border-2" : "border"
                    }`}
                    style={{
                      backgroundColor: colors.surfaceSecondary,
                      borderColor: isFocused.wateringFrequency
                        ? colors.primary
                        : errors.wateringFrequency
                        ? colors.error
                        : colors.border,
                    }}
                  >
                    <View className="flex-row items-center">
                      <Ionicons
                        name="water"
                        size={20}
                        color={
                          isFocused.wateringFrequency
                            ? colors.primary
                            : colors.textSecondary
                        }
                        style={{ marginRight: 12 }}
                      />
                      <TextInput
                        className="flex-1 text-base"
                        value={formData.wateringFrequency}
                        onChangeText={(value) =>
                          handleInputChange("wateringFrequency", value)
                        }
                        placeholder="7"
                        placeholderTextColor={colors.textMuted}
                        keyboardType="numeric"
                        onFocus={() => handleInputFocus("wateringFrequency")}
                        onBlur={() => handleInputBlur("wateringFrequency")}
                        style={{ color: colors.text }}
                      />
                      <Text style={{ color: colors.textSecondary }}>days</Text>
                    </View>
                  </View>
                  {errors.wateringFrequency && (
                    <Text
                      className="mt-1 text-sm"
                      style={{ color: colors.error }}
                    >
                      {errors.wateringFrequency}
                    </Text>
                  )}
                </View>

                {/* Fertilizing Frequency */}
                <View>
                  <Text
                    className="text-sm font-semibold mb-2"
                    style={{ color: colors.text }}
                  >
                    Fertilizing Frequency (days) *
                  </Text>
                  <View
                    className={`p-4 rounded-xl border ${
                      isFocused.fertilizingFrequency ? "border-2" : "border"
                    }`}
                    style={{
                      backgroundColor: colors.surfaceSecondary,
                      borderColor: isFocused.fertilizingFrequency
                        ? colors.primary
                        : errors.fertilizingFrequency
                        ? colors.error
                        : colors.border,
                    }}
                  >
                    <View className="flex-row items-center">
                      <Ionicons
                        name="leaf"
                        size={20}
                        color={
                          isFocused.fertilizingFrequency
                            ? colors.primary
                            : colors.textSecondary
                        }
                        style={{ marginRight: 12 }}
                      />
                      <TextInput
                        className="flex-1 text-base"
                        value={formData.fertilizingFrequency}
                        onChangeText={(value) =>
                          handleInputChange("fertilizingFrequency", value)
                        }
                        placeholder="30"
                        placeholderTextColor={colors.textMuted}
                        keyboardType="numeric"
                        onFocus={() => handleInputFocus("fertilizingFrequency")}
                        onBlur={() => handleInputBlur("fertilizingFrequency")}
                        style={{ color: colors.text }}
                      />
                      <Text style={{ color: colors.textSecondary }}>days</Text>
                    </View>
                  </View>
                  {errors.fertilizingFrequency && (
                    <Text
                      className="mt-1 text-sm"
                      style={{ color: colors.error }}
                    >
                      {errors.fertilizingFrequency}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          </View>

          {/* Notes Card */}
          <View
            className="rounded-2xl shadow-sm border overflow-hidden mb-6"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="px-4 py-4">
              <View className="flex-row items-center mb-4">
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

              <View>
                <View
                  className={`p-4 rounded-xl border ${
                    isFocused.notes ? "border-2" : "border"
                  }`}
                  style={{
                    backgroundColor: colors.surfaceSecondary,
                    borderColor: isFocused.notes
                      ? colors.primary
                      : colors.border,
                  }}
                >
                  <TextInput
                    className="text-base"
                    value={formData.notes}
                    onChangeText={(value) => handleInputChange("notes", value)}
                    placeholder="Add any special care notes..."
                    placeholderTextColor={colors.textMuted}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    onFocus={() => handleInputFocus("notes")}
                    onBlur={() => handleInputBlur("notes")}
                    style={{ color: colors.text }}
                  />
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};
