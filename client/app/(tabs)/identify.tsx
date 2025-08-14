import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Image,
  Modal,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useAuthStore } from "../../stores/authStore";
import { useThemeStore } from "../../stores/themeStore";
import api from "../../services/api";
import { LoadingSpinner } from "../../components/LoadingSpinner";

interface IdentificationRecord {
  _id: string;
  plantName: string;
  scientificName: string;
  confidence: number;
  imageUrl?: string;
  createdAt: string;
  description?: string;
  careInstructions?: {
    watering: string;
    light: string;
    temperature: string;
    humidity: string;
  };
  family?: string;
  origin?: string;
  growthRate?: string;
  maxHeight?: string;
  toxicity?: string;
}

export default function IdentifyScreen() {
  const { user } = useAuthStore();
  const { colors } = useThemeStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [identifications, setIdentifications] = useState<
    IdentificationRecord[]
  >([]);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [identifying, setIdentifying] = useState(false);
  const [currentIdentification, setCurrentIdentification] =
    useState<IdentificationRecord | null>(null);

  useEffect(() => {
    // Only load data if user is authenticated
    if (user) {
      loadIdentifications();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadIdentifications = async () => {
    try {
      setLoading(true);
      const response = await api.getIdentificationHistory();
      if (response.success) {
        setIdentifications(response.data);
      } else {
        console.error("Failed to load identifications:", response.error);
      }
    } catch (error) {
      console.error("Error loading identifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadIdentifications();
    setRefreshing(false);
  };

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Please grant camera roll permissions to select images."
      );
      return false;
    }
    return true;
  };

  const handleTakePhoto = async () => {
    console.log("handleTakePhoto called");
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      console.log("Camera permission status:", status);
      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Please grant camera permissions to take photos."
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      console.log("Camera result:", result);
      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        setShowImagePicker(true);
      }
    } catch (error) {
      console.error("Error in handleTakePhoto:", error);
      Alert.alert("Error", "Failed to open camera. Please try again.");
    }
  };

  const handleChooseFromGallery = async () => {
    console.log("handleChooseFromGallery called");
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      console.log("Gallery result:", result);
      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        setShowImagePicker(true);
      }
    } catch (error) {
      console.error("Error in handleChooseFromGallery:", error);
      Alert.alert("Error", "Failed to open gallery. Please try again.");
    }
  };

  const handleIdentifyPlant = async () => {
    console.log(
      "handleIdentifyPlant called with selectedImage:",
      !!selectedImage
    );
    if (!selectedImage) return;

    try {
      setIdentifying(true);
      console.log("Starting image upload...");

      // First upload the image
      const uploadResponse = await api.uploadImage(selectedImage);
      console.log("Upload response:", uploadResponse);
      if (!uploadResponse.success) {
        throw new Error("Failed to upload image");
      }

      console.log("Starting plant identification...");
      // Then identify the plant
      const identifyResponse = await api.identifyPlant({
        imageUrl: uploadResponse.data.imageUrl,
      });
      console.log("Identify response:", identifyResponse);

      if (identifyResponse.success) {
        setCurrentIdentification(identifyResponse.data);
        await loadIdentifications(); // Refresh the list
      } else {
        throw new Error(identifyResponse.error || "Failed to identify plant");
      }
    } catch (error) {
      console.error("Error identifying plant:", error);
      Alert.alert("Error", "Failed to identify plant. Please try again.");
    } finally {
      setIdentifying(false);
      setShowImagePicker(false);
      setSelectedImage(null);
    }
  };

  const handleIdentificationPress = (identificationId: string) => {
    // Navigate to identification details screen (we'll create this later)
    console.log("Navigate to identification details:", identificationId);
  };

  const handleSaveIdentification = async (identificationId: string) => {
    try {
      const response = await api.saveIdentification(identificationId);
      if (response.success) {
        Alert.alert(
          "Success",
          `Plant "${
            response.data?.plantName || "Unknown"
          }" saved to your garden!`,
          [
            {
              text: "View in Garden",
              onPress: () => {
                // Navigate to garden tab
                router.push("/(tabs)/garden");
              },
            },
            {
              text: "OK",
              style: "default",
            },
          ]
        );
        await loadIdentifications(); // Refresh the list
      } else {
        Alert.alert(
          "Error",
          "Failed to save identification. Please try again."
        );
      }
    } catch (error) {
      console.error("Error saving identification:", error);
      Alert.alert("Error", "Failed to save identification. Please try again.");
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading identifications..." />;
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
                  Plant Identification
                </Text>
                <Text
                  className="text-xs mt-0.5"
                  style={{ color: colors.textSecondary }}
                >
                  Identify plants with AI
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View
        className="px-4 py-4 border-b"
        style={{
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
        }}
      >
        <Text className="text-lg font-bold mb-4" style={{ color: colors.text }}>
          Identify a Plant
        </Text>

        <View className="flex-row space-x-4">
          <TouchableOpacity
            className="flex-1 p-4 rounded-xl items-center"
            style={{
              backgroundColor: colors.primary,
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 4,
              minHeight: 80, // Ensure minimum touchable area
            }}
            onPress={() => {
              console.log("Take Photo button pressed");
              handleTakePhoto();
            }}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} // Increase touch area
          >
            <View className="bg-white/20 p-2 rounded-full mb-2">
              <Ionicons name="camera" size={24} color="white" />
            </View>
            <Text className="text-white font-semibold text-center">
              Take Photo
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-1 p-4 rounded-xl items-center"
            style={{
              backgroundColor: colors.success,
              shadowColor: colors.success,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 4,
              minHeight: 80, // Ensure minimum touchable area
            }}
            onPress={() => {
              console.log("Choose Photo button pressed");
              handleChooseFromGallery();
            }}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} // Increase touch area
          >
            <View className="bg-white/20 p-2 rounded-full mb-2">
              <Ionicons name="images" size={24} color="white" />
            </View>
            <Text className="text-white font-semibold text-center">
              Choose Photo
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View className="p-4">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold" style={{ color: colors.text }}>
              Recent Identifications
            </Text>
            <Text className="text-sm" style={{ color: colors.textSecondary }}>
              {identifications.length} total
            </Text>
          </View>

          {identifications.length === 0 ? (
            <View
              className="p-8 rounded-xl items-center"
              style={{ backgroundColor: colors.surface }}
            >
              <View
                className="w-16 h-16 rounded-full items-center justify-center mb-4"
                style={{ backgroundColor: colors.primaryLight }}
              >
                <Ionicons name="leaf" size={32} color={colors.primary} />
              </View>
              <Text
                className="text-lg font-semibold mb-2 text-center"
                style={{ color: colors.text }}
              >
                No Identifications Yet
              </Text>
              <Text
                className="text-center"
                style={{ color: colors.textSecondary }}
              >
                Start identifying plants by taking a photo or choosing from your
                gallery
              </Text>
            </View>
          ) : (
            <View className="space-y-4">
              {identifications.map((identification) => (
                <TouchableOpacity
                  key={identification._id}
                  className="p-4 rounded-xl shadow-sm border"
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  }}
                  onPress={() => handleIdentificationPress(identification._id)}
                >
                  <View className="flex-row items-center">
                    <View className="w-16 h-16 rounded-lg items-center justify-center mr-4">
                      {identification.imageUrl ? (
                        <Image
                          source={{ uri: identification.imageUrl }}
                          className="w-16 h-16 rounded-lg"
                        />
                      ) : (
                        <View
                          className="w-16 h-16 rounded-lg items-center justify-center"
                          style={{ backgroundColor: colors.surfaceSecondary }}
                        >
                          <Ionicons
                            name="leaf"
                            size={24}
                            color={colors.textSecondary}
                          />
                        </View>
                      )}
                    </View>
                    <View className="flex-1">
                      <Text
                        className="text-lg font-semibold"
                        style={{ color: colors.text }}
                      >
                        {identification.plantName}
                      </Text>
                      <View className="flex-row items-center mt-1">
                        <View className="flex-row items-center">
                          <Ionicons
                            name="checkmark-circle"
                            size={14}
                            color={colors.success}
                          />
                          <Text
                            className="ml-1 text-sm font-medium"
                            style={{ color: colors.text }}
                          >
                            {identification.confidence.toFixed(1)}% confidence
                          </Text>
                        </View>
                      </View>
                      <Text
                        className="text-xs mt-1"
                        style={{ color: colors.textSecondary }}
                      >
                        {new Date(
                          identification.createdAt
                        ).toLocaleDateString()}
                      </Text>
                    </View>
                    <TouchableOpacity
                      className="p-2 rounded-full"
                      style={{ backgroundColor: colors.primaryLight }}
                      onPress={() =>
                        handleSaveIdentification(identification._id)
                      }
                    >
                      <Ionicons name="add" size={20} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Image Picker Modal */}
      <Modal
        visible={showImagePicker}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1" style={{ backgroundColor: colors.background }}>
          {/* Modal Header */}
          <View
            className="flex-row items-center justify-between p-4 border-b"
            style={{
              backgroundColor: colors.surface,
              borderBottomColor: colors.border,
              paddingTop: 50,
            }}
          >
            <TouchableOpacity
              onPress={() => {
                setShowImagePicker(false);
                setSelectedImage(null);
              }}
              className="p-2"
            >
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
            <Text
              className="text-lg font-semibold"
              style={{ color: colors.text }}
            >
              Identify Plant
            </Text>
            <View className="w-10" />
          </View>

          {/* Image Preview */}
          <View className="flex-1 p-4">
            {selectedImage && (
              <View className="flex-1">
                <Image
                  source={{ uri: selectedImage }}
                  className="w-full h-80 rounded-xl mb-4"
                  resizeMode="cover"
                />

                <View className="flex-row space-x-4">
                  <TouchableOpacity
                    className="flex-1 p-4 rounded-xl items-center"
                    style={{
                      backgroundColor: colors.error,
                    }}
                    onPress={() => {
                      setShowImagePicker(false);
                      setSelectedImage(null);
                    }}
                  >
                    <Text className="text-white font-semibold">Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    className="flex-1 p-4 rounded-xl items-center"
                    style={{
                      backgroundColor: colors.primary,
                    }}
                    onPress={handleIdentifyPlant}
                    disabled={identifying}
                  >
                    {identifying ? (
                      <ActivityIndicator color="white" />
                    ) : (
                      <Text className="text-white font-semibold">
                        Identify Plant
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Results Modal */}
      <Modal
        visible={!!currentIdentification}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1" style={{ backgroundColor: colors.background }}>
          {/* Modal Header */}
          <View
            className="flex-row items-center justify-between p-4 border-b"
            style={{
              backgroundColor: colors.surface,
              borderBottomColor: colors.border,
              paddingTop: 50,
            }}
          >
            <TouchableOpacity
              onPress={() => setCurrentIdentification(null)}
              className="p-2"
            >
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
            <Text
              className="text-lg font-semibold"
              style={{ color: colors.text }}
            >
              Identification Result
            </Text>
            <View className="w-10" />
          </View>

          {/* Results Content */}
          <ScrollView className="flex-1 p-4">
            {currentIdentification && (
              <View className="space-y-6">
                {/* Plant Image */}
                {currentIdentification.imageUrl && (
                  <Image
                    source={{ uri: currentIdentification.imageUrl }}
                    className="w-full h-64 rounded-xl"
                    resizeMode="cover"
                  />
                )}

                {/* Plant Info */}
                <View
                  className="p-4 rounded-xl"
                  style={{ backgroundColor: colors.surface }}
                >
                  <Text
                    className="text-2xl font-bold mb-2"
                    style={{ color: colors.text }}
                  >
                    {currentIdentification.plantName}
                  </Text>
                  <Text
                    className="text-lg italic mb-3"
                    style={{ color: colors.textSecondary }}
                  >
                    {currentIdentification.scientificName}
                  </Text>

                  <View className="flex-row items-center mb-3">
                    <View
                      className="px-3 py-1 rounded-full"
                      style={{
                        backgroundColor:
                          currentIdentification.confidence >= 80
                            ? colors.success + "20"
                            : currentIdentification.confidence >= 60
                            ? colors.warning + "20"
                            : colors.error + "20",
                      }}
                    >
                      <Text
                        className="font-semibold"
                        style={{
                          color:
                            currentIdentification.confidence >= 80
                              ? colors.success
                              : currentIdentification.confidence >= 60
                              ? colors.warning
                              : colors.error,
                        }}
                      >
                        {currentIdentification.confidence.toFixed(1)}%
                        confidence
                      </Text>
                    </View>
                  </View>

                  {currentIdentification.description && (
                    <Text
                      className="text-base mb-4"
                      style={{ color: colors.text }}
                    >
                      {currentIdentification.description}
                    </Text>
                  )}

                  {/* Plant Details */}
                  {currentIdentification.family && (
                    <View className="mb-3">
                      <Text
                        className="text-sm font-semibold"
                        style={{ color: colors.textSecondary }}
                      >
                        Family
                      </Text>
                      <Text
                        className="text-base"
                        style={{ color: colors.text }}
                      >
                        {currentIdentification.family}
                      </Text>
                    </View>
                  )}

                  {currentIdentification.origin && (
                    <View className="mb-3">
                      <Text
                        className="text-sm font-semibold"
                        style={{ color: colors.textSecondary }}
                      >
                        Origin
                      </Text>
                      <Text
                        className="text-base"
                        style={{ color: colors.text }}
                      >
                        {currentIdentification.origin}
                      </Text>
                    </View>
                  )}

                  {currentIdentification.growthRate && (
                    <View className="mb-3">
                      <Text
                        className="text-sm font-semibold"
                        style={{ color: colors.textSecondary }}
                      >
                        Growth Rate
                      </Text>
                      <Text
                        className="text-base"
                        style={{ color: colors.text }}
                      >
                        {currentIdentification.growthRate}
                      </Text>
                    </View>
                  )}

                  {currentIdentification.maxHeight && (
                    <View className="mb-3">
                      <Text
                        className="text-sm font-semibold"
                        style={{ color: colors.textSecondary }}
                      >
                        Max Height
                      </Text>
                      <Text
                        className="text-base"
                        style={{ color: colors.text }}
                      >
                        {currentIdentification.maxHeight}
                      </Text>
                    </View>
                  )}

                  {currentIdentification.toxicity && (
                    <View className="mb-3">
                      <Text
                        className="text-sm font-semibold"
                        style={{ color: colors.textSecondary }}
                      >
                        Toxicity
                      </Text>
                      <Text
                        className="text-base"
                        style={{ color: colors.text }}
                      >
                        {currentIdentification.toxicity}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Care Instructions */}
                {currentIdentification.careInstructions && (
                  <View
                    className="p-4 rounded-xl"
                    style={{ backgroundColor: colors.surface }}
                  >
                    <Text
                      className="text-xl font-bold mb-4"
                      style={{ color: colors.text }}
                    >
                      Care Instructions
                    </Text>

                    <View className="space-y-4">
                      <View>
                        <Text
                          className="text-sm font-semibold mb-1"
                          style={{ color: colors.textSecondary }}
                        >
                          💧 Watering
                        </Text>
                        <Text
                          className="text-base"
                          style={{ color: colors.text }}
                        >
                          {currentIdentification.careInstructions.watering}
                        </Text>
                      </View>

                      <View>
                        <Text
                          className="text-sm font-semibold mb-1"
                          style={{ color: colors.textSecondary }}
                        >
                          ☀️ Light
                        </Text>
                        <Text
                          className="text-base"
                          style={{ color: colors.text }}
                        >
                          {currentIdentification.careInstructions.light}
                        </Text>
                      </View>

                      <View>
                        <Text
                          className="text-sm font-semibold mb-1"
                          style={{ color: colors.textSecondary }}
                        >
                          🌡️ Temperature
                        </Text>
                        <Text
                          className="text-base"
                          style={{ color: colors.text }}
                        >
                          {currentIdentification.careInstructions.temperature}
                        </Text>
                      </View>

                      <View>
                        <Text
                          className="text-sm font-semibold mb-1"
                          style={{ color: colors.textSecondary }}
                        >
                          💨 Humidity
                        </Text>
                        <Text
                          className="text-base"
                          style={{ color: colors.text }}
                        >
                          {currentIdentification.careInstructions.humidity}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Action Buttons */}
                <View className="flex-row space-x-4">
                  <TouchableOpacity
                    className="flex-1 p-4 rounded-xl items-center"
                    style={{
                      backgroundColor: colors.success,
                    }}
                    onPress={async () => {
                      if (currentIdentification) {
                        await handleSaveIdentification(
                          currentIdentification._id
                        );
                        setCurrentIdentification(null);
                      }
                    }}
                  >
                    <Text className="text-white font-semibold">
                      Save to Garden
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    className="flex-1 p-4 rounded-xl items-center"
                    style={{
                      backgroundColor: colors.primary,
                    }}
                    onPress={() => setCurrentIdentification(null)}
                  >
                    <Text className="text-white font-semibold">Done</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
