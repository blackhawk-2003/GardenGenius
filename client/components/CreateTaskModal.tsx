import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../stores/themeStore";
import api from "../services/api";

interface Plant {
  _id: string;
  name: string;
  species: string;
}

interface CreateTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onTaskCreated: () => void;
}

const categories = [
  { value: "watering", label: "Watering", icon: "water" },
  { value: "fertilizing", label: "Fertilizing", icon: "leaf" },
  { value: "pruning", label: "Pruning", icon: "cut" },
  { value: "repotting", label: "Repotting", icon: "swap-horizontal" },
  { value: "pest-control", label: "Pest Control", icon: "bug" },
  { value: "harvesting", label: "Harvesting", icon: "basket" },
  { value: "planting", label: "Planting", icon: "seed" },
  { value: "maintenance", label: "Maintenance", icon: "construct" },
  { value: "other", label: "Other", icon: "list" },
];

const priorities = [
  { value: "low", label: "Low", color: "#10B981" },
  { value: "medium", label: "Medium", color: "#F59E0B" },
  { value: "high", label: "High", color: "#EF4444" },
  { value: "urgent", label: "Urgent", color: "#DC2626" },
];

export default function CreateTaskModal({
  visible,
  onClose,
  onTaskCreated,
}: CreateTaskModalProps) {
  const { colors } = useThemeStore();
  const [loading, setLoading] = useState(false);
  const [plants, setPlants] = useState<Plant[]>([]);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("watering");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [selectedPlant, setSelectedPlant] = useState("");
  const [location, setLocation] = useState("");
  const [estimatedDuration, setEstimatedDuration] = useState("30");
  const [tags, setTags] = useState("");

  useEffect(() => {
    if (visible) {
      loadPlants();
      // Set default due date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setDueDate(tomorrow.toISOString().split("T")[0]);
    }
  }, [visible]);

  const loadPlants = async () => {
    try {
      const response = await api.getPlants();
      if (response.success) {
        setPlants(response.data);
      }
    } catch (error) {
      console.error("Error loading plants:", error);
    }
  };

  const handleCreateTask = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a task title");
      return;
    }

    if (!dueDate) {
      Alert.alert("Error", "Please select a due date");
      return;
    }

    try {
      setLoading(true);

      const taskData = {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        dueDate: new Date(dueDate).toISOString(),
        plantId: selectedPlant || null,
        location: location.trim(),
        estimatedDuration: parseInt(estimatedDuration) || 30,
        tags: tags.split(",").map(tag => tag.trim()).filter(tag => tag),
      };

      const response = await api.createTask(taskData);
      if (response.success) {
        Alert.alert("Success", "Task created successfully!");
        resetForm();
        onTaskCreated();
        onClose();
      }
    } catch (error) {
      console.error("Error creating task:", error);
      Alert.alert("Error", "Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setCategory("watering");
    setPriority("medium");
    setSelectedPlant("");
    setLocation("");
    setEstimatedDuration("30");
    setTags("");
  };

  const handleClose = () => {
    if (loading) return;
    resetForm();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View className="flex-1" style={{ backgroundColor: colors.background }}>
        {/* Header */}
        <View
          className="flex-row items-center justify-between p-4 border-b"
          style={{
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
            paddingTop: 50,
          }}
        >
          <TouchableOpacity onPress={handleClose} disabled={loading}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text
            className="text-lg font-semibold"
            style={{ color: colors.text }}
          >
            Create New Task
          </Text>
          <TouchableOpacity
            onPress={handleCreateTask}
            disabled={loading || !title.trim()}
            style={{ opacity: loading || !title.trim() ? 0.5 : 1 }}
          >
            {loading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Text
                className="text-base font-medium"
                style={{ color: colors.primary }}
              >
                Create
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
          {/* Title */}
          <View className="mb-4">
            <Text
              className="text-base font-medium mb-2"
              style={{ color: colors.text }}
            >
              Task Title *
            </Text>
            <TextInput
              className="p-3 rounded-lg border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              }}
              placeholder="Enter task title"
              placeholderTextColor={colors.textSecondary}
              value={title}
              onChangeText={setTitle}
              maxLength={100}
            />
          </View>

          {/* Description */}
          <View className="mb-4">
            <Text
              className="text-base font-medium mb-2"
              style={{ color: colors.text }}
            >
              Description
            </Text>
            <TextInput
              className="p-3 rounded-lg border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
                height: 80,
              }}
              placeholder="Enter task description"
              placeholderTextColor={colors.textSecondary}
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
              maxLength={500}
            />
          </View>

          {/* Category */}
          <View className="mb-4">
            <Text
              className="text-base font-medium mb-2"
              style={{ color: colors.text }}
            >
              Category
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="flex-row"
            >
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.value}
                  className={`mr-3 px-4 py-2 rounded-full border ${
                    category === cat.value ? "" : ""
                  }`}
                  style={{
                    backgroundColor:
                      category === cat.value
                        ? colors.primary
                        : colors.surface,
                    borderColor: colors.border,
                  }}
                  onPress={() => setCategory(cat.value)}
                >
                  <View className="flex-row items-center">
                    <Ionicons
                      name={cat.icon as any}
                      size={16}
                      color={
                        category === cat.value ? "white" : colors.textSecondary
                      }
                    />
                    <Text
                      className="ml-2 text-sm font-medium"
                      style={{
                        color:
                          category === cat.value ? "white" : colors.textSecondary,
                      }}
                    >
                      {cat.label}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Priority */}
          <View className="mb-4">
            <Text
              className="text-base font-medium mb-2"
              style={{ color: colors.text }}
            >
              Priority
            </Text>
            <View className="flex-row flex-wrap">
              {priorities.map((pri) => (
                <TouchableOpacity
                  key={pri.value}
                  className={`mr-3 mb-2 px-4 py-2 rounded-full border ${
                    priority === pri.value ? "" : ""
                  }`}
                  style={{
                    backgroundColor:
                      priority === pri.value ? pri.color : colors.surface,
                    borderColor: colors.border,
                  }}
                  onPress={() => setPriority(pri.value)}
                >
                  <Text
                    className="text-sm font-medium"
                    style={{
                      color:
                        priority === pri.value ? "white" : colors.textSecondary,
                    }}
                  >
                    {pri.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Due Date */}
          <View className="mb-4">
            <Text
              className="text-base font-medium mb-2"
              style={{ color: colors.text }}
            >
              Due Date *
            </Text>
            <TextInput
              className="p-3 rounded-lg border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              }}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textSecondary}
              value={dueDate}
              onChangeText={setDueDate}
            />
          </View>

          {/* Plant Selection */}
          {plants.length > 0 && (
            <View className="mb-4">
              <Text
                className="text-base font-medium mb-2"
                style={{ color: colors.text }}
              >
                Related Plant (Optional)
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="flex-row"
              >
                <TouchableOpacity
                  className={`mr-3 px-4 py-2 rounded-full border ${
                    selectedPlant === "" ? "" : ""
                  }`}
                  style={{
                    backgroundColor:
                      selectedPlant === "" ? colors.primary : colors.surface,
                    borderColor: colors.border,
                  }}
                  onPress={() => setSelectedPlant("")}
                >
                  <Text
                    className="text-sm font-medium"
                    style={{
                      color:
                        selectedPlant === "" ? "white" : colors.textSecondary,
                    }}
                  >
                    None
                  </Text>
                </TouchableOpacity>
                {plants.map((plant) => (
                  <TouchableOpacity
                    key={plant._id}
                    className={`mr-3 px-4 py-2 rounded-full border ${
                      selectedPlant === plant._id ? "" : ""
                    }`}
                    style={{
                      backgroundColor:
                        selectedPlant === plant._id
                          ? colors.primary
                          : colors.surface,
                      borderColor: colors.border,
                    }}
                    onPress={() => setSelectedPlant(plant._id)}
                  >
                    <Text
                      className="text-sm font-medium"
                      style={{
                        color:
                          selectedPlant === plant._id
                            ? "white"
                            : colors.textSecondary,
                      }}
                    >
                      {plant.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Location */}
          <View className="mb-4">
            <Text
              className="text-base font-medium mb-2"
              style={{ color: colors.text }}
            >
              Location
            </Text>
            <TextInput
              className="p-3 rounded-lg border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              }}
              placeholder="e.g., Backyard, Balcony, Kitchen"
              placeholderTextColor={colors.textSecondary}
              value={location}
              onChangeText={setLocation}
            />
          </View>

          {/* Estimated Duration */}
          <View className="mb-4">
            <Text
              className="text-base font-medium mb-2"
              style={{ color: colors.text }}
            >
              Estimated Duration (minutes)
            </Text>
            <TextInput
              className="p-3 rounded-lg border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              }}
              placeholder="30"
              placeholderTextColor={colors.textSecondary}
              value={estimatedDuration}
              onChangeText={setEstimatedDuration}
              keyboardType="numeric"
            />
          </View>

          {/* Tags */}
          <View className="mb-6">
            <Text
              className="text-base font-medium mb-2"
              style={{ color: colors.text }}
            >
              Tags (comma separated)
            </Text>
            <TextInput
              className="p-3 rounded-lg border"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.text,
              }}
              placeholder="e.g., urgent, outdoor, seasonal"
              placeholderTextColor={colors.textSecondary}
              value={tags}
              onChangeText={setTags}
            />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
