import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useThemeStore } from "../stores/themeStore";
import { useAuthStore } from "../stores/authStore";
import api from "../services/api";

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  onProfileUpdated?: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  visible,
  onClose,
  onProfileUpdated,
}) => {
  const { colors } = useThemeStore();
  const { user, updateUser } = useAuthStore();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && user) {
      setName(user.name || "");
      setBio(user.bio || "");
      setSelectedImage(null);
    }
  }, [visible, user]);

  const handleImagePicker = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission needed",
          "Please grant camera roll permissions to change your profile photo."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Image picker error:", error);
      Alert.alert("Error", "Failed to pick image. Please try again.");
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Name is required");
      return;
    }

    try {
      setLoading(true);

      let avatarUrl = user?.avatar;
      if (selectedImage) {
        // Upload image and get URL
        const uploadResponse = await api.uploadImage(selectedImage);
        if (uploadResponse.success) {
          avatarUrl = uploadResponse.data.imageUrl; // Fixed: use imageUrl instead of url
        }
      }

      const updateData: any = {
        name: name.trim(),
        bio: bio.trim(),
      };

      if (avatarUrl !== user?.avatar) {
        updateData.avatar = avatarUrl;
      }

      const response = await api.updateProfile(updateData);

      if (response.success) {
        // Update the auth store with the new user data
        updateUser(response.data);
        onProfileUpdated?.();
        Alert.alert("Success", "Profile updated successfully!");
      } else {
        Alert.alert("Error", response.error || "Failed to update profile");
      }
    } catch (error) {
      console.error("Update profile error:", error);
      Alert.alert("Error", "Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Header */}
        <View
          className="flex-row items-center justify-between p-4 border-b"
          style={{
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
            paddingTop: 50,
          }}
        >
          <TouchableOpacity onPress={onClose}>
            <Text
              className="text-lg font-medium"
              style={{ color: colors.primary }}
            >
              Cancel
            </Text>
          </TouchableOpacity>
          <Text
            className="text-lg font-semibold"
            style={{ color: colors.text }}
          >
            Edit Profile
          </Text>
          <TouchableOpacity onPress={handleSave} disabled={loading}>
            {loading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Text
                className="text-lg font-medium"
                style={{ color: colors.primary }}
              >
                Save
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1"
          style={{ backgroundColor: colors.background }}
          contentContainerStyle={{ padding: 20 }}
        >
          {/* Profile Photo */}
          <View className="items-center mb-6">
            <TouchableOpacity
              className="w-24 h-24 rounded-full overflow-hidden border-4 items-center justify-center"
              style={{ borderColor: colors.border }}
              onPress={handleImagePicker}
            >
              {selectedImage ? (
                <Image
                  source={{ uri: selectedImage }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : user?.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <View
                  className="w-full h-full items-center justify-center"
                  style={{ backgroundColor: colors.primaryLight }}
                >
                  <Ionicons name="person" size={40} color={colors.primary} />
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              className="mt-2 px-4 py-2 rounded-lg"
              style={{ backgroundColor: colors.primaryLight }}
              onPress={handleImagePicker}
            >
              <Text
                className="text-sm font-medium"
                style={{ color: colors.primary }}
              >
                Change Photo
              </Text>
            </TouchableOpacity>
          </View>

          {/* Name Input */}
          <View className="mb-4">
            <Text
              className="text-sm font-medium mb-2"
              style={{ color: colors.text }}
            >
              Name
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              className="p-3 rounded-lg border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              }}
              placeholder="Enter your name"
              placeholderTextColor={colors.textSecondary}
              maxLength={50}
            />
          </View>

          {/* Bio Input */}
          <View className="mb-6">
            <Text
              className="text-sm font-medium mb-2"
              style={{ color: colors.text }}
            >
              Bio
            </Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              className="p-3 rounded-lg border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
                minHeight: 100,
              }}
              placeholder="Tell us about yourself..."
              placeholderTextColor={colors.textSecondary}
              multiline
              textAlignVertical="top"
              maxLength={200}
            />
            <Text
              className="text-xs mt-1 text-right"
              style={{ color: colors.textSecondary }}
            >
              {bio.length}/200
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};
