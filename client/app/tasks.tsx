import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Alert,
  ActivityIndicator,
  RefreshControl,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../stores/themeStore";
import { router, useFocusEffect } from "expo-router";
import api from "../services/api";
import CreateTaskModal from "../components/CreateTaskModal";

interface Task {
  _id: string;
  title: string;
  description: string;
  category: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "pending" | "in-progress" | "completed" | "cancelled";
  dueDate: string;
  isOverdue: boolean;
  daysOverdue: number;
  plantId?: {
    _id: string;
    name: string;
    species: string;
  };
  location: string;
  estimatedDuration: number;
  tags: string[];
}

export default function TasksScreen() {
  const { colors } = useThemeStore();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  useEffect(() => {
    loadTasks();
  }, []);

  // Reload tasks when filters change
  useEffect(() => {
    loadTasks();
  }, [searchQuery, selectedCategory, selectedStatus]);

  // Reload tasks when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadTasks();
    }, [])
  );

  const loadTasks = async () => {
    try {
      setLoading(true);
      const params = {
        search: searchQuery || undefined,
        category: selectedCategory !== "all" ? selectedCategory : undefined,
        status: selectedStatus !== "all" ? selectedStatus : undefined,
      };

      // Remove undefined values to prevent API issues
      Object.keys(params).forEach((key) => {
        if (params[key] === undefined) {
          delete params[key];
        }
      });

      const response = await api.getAllTasks(params);
      console.log("Tasks response:", response);
      if (response.success) {
        // Handle different response structures and ensure unique tasks
        const tasksData = response.data?.tasks || response.data || [];
        const uniqueTasks = Array.isArray(tasksData)
          ? tasksData.filter(
              (task, index, self) =>
                index === self.findIndex((t) => t._id === task._id)
            )
          : [];
        setTasks(uniqueTasks);
      } else {
        setTasks([]);
      }
    } catch (error) {
      console.error("Error loading tasks:", error);
      Alert.alert("Error", "Failed to load tasks");
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTasks();
    setRefreshing(false);
  };

  const handleTaskCreated = () => {
    loadTasks();
  };

  const handleCompleteTask = async (taskId: string) => {
    try {
      const response = await api.completeCustomTask(taskId);
      if (response.success) {
        await loadTasks();
      }
    } catch (error) {
      console.error("Error completing task:", error);
      Alert.alert("Error", "Failed to complete task");
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    Alert.alert("Delete Task", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const response = await api.deleteTask(taskId);
            if (response.success) {
              await loadTasks();
            }
          } catch (error) {
            console.error("Error deleting task:", error);
            Alert.alert("Error", "Failed to delete task");
          }
        },
      },
    ]);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "#DC2626";
      case "high":
        return "#EF4444";
      case "medium":
        return "#F59E0B";
      case "low":
        return "#10B981";
      default:
        return colors.textSecondary;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "#10B981";
      case "in-progress":
        return "#3B82F6";
      case "pending":
        return "#F59E0B";
      case "cancelled":
        return "#EF4444";
      default:
        return colors.textSecondary;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "watering":
        return "water";
      case "fertilizing":
        return "leaf";
      case "pruning":
        return "cut";
      case "repotting":
        return "swap-horizontal";
      case "pest-control":
        return "bug";
      case "harvesting":
        return "basket";
      case "planting":
        return "seed";
      case "maintenance":
        return "construct";
      default:
        return "list";
    }
  };

  const renderTaskItem = ({ item }: { item: Task }) => (
    <View className="mx-6 mt-4">
      <View
        className="rounded-2xl shadow-sm border overflow-hidden"
        style={{
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderLeftWidth: 4,
          borderLeftColor: getPriorityColor(item.priority),
        }}
      >
        <View className="px-4 py-4">
          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              <View className="flex-row items-center mb-3">
                <View
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: colors.primaryLight }}
                >
                  <Ionicons
                    name={getCategoryIcon(item.category) as any}
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <View className="flex-1">
                  <Text
                    className="text-base font-semibold"
                    style={{ color: colors.text }}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text className="text-sm" style={{ color: colors.textSecondary }}>
                    {item.category.charAt(0).toUpperCase() + item.category.slice(1)} • {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)}
                  </Text>
                </View>
              </View>

              {item.description && (
                <Text
                  className="text-sm mb-3"
                  style={{ color: colors.textSecondary }}
                  numberOfLines={2}
                >
                  {item.description}
                </Text>
              )}

              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center">
                  <View
                    className="px-3 py-1.5 rounded-full mr-2"
                    style={{ backgroundColor: getStatusColor(item.status) + "20" }}
                  >
                    <Text
                      className="text-xs font-medium"
                      style={{ color: getStatusColor(item.status) }}
                    >
                      {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </Text>
                  </View>
                  {item.isOverdue && (
                    <View
                      className="px-3 py-1.5 rounded-full"
                      style={{ backgroundColor: colors.error + "20" }}
                    >
                      <Text
                        className="text-xs font-medium"
                        style={{ color: colors.error }}
                      >
                        Overdue
                      </Text>
                    </View>
                  )}
                </View>
                <Text className="text-sm" style={{ color: colors.textSecondary }}>
                  Due: {new Date(item.dueDate).toLocaleDateString()}
                </Text>
              </View>

              {item.plantId && (
                <View
                  className="flex-row items-center p-3 rounded-xl"
                  style={{ backgroundColor: colors.primaryLight + "20" }}
                >
                  <View
                    className="w-8 h-8 rounded-full items-center justify-center mr-2"
                    style={{ backgroundColor: colors.primaryLight }}
                  >
                    <Ionicons name="leaf" size={16} color={colors.primary} />
                  </View>
                  <View>
                    <Text
                      className="text-sm font-medium"
                      style={{ color: colors.text }}
                    >
                      {item.plantId.name}
                    </Text>
                    <Text
                      className="text-xs"
                      style={{ color: colors.textSecondary }}
                    >
                      {item.plantId.species}
                    </Text>
                  </View>
                </View>
              )}
            </View>

            <View className="flex-row items-center ml-3">
              {item.status === "pending" && (
                <TouchableOpacity
                  className="p-2 rounded-full mr-2"
                  style={{
                    backgroundColor: colors.success,
                    shadowColor: colors.success,
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.2,
                    shadowRadius: 4,
                    elevation: 4,
                  }}
                  onPress={() => handleCompleteTask(item._id)}
                >
                  <Ionicons name="checkmark" size={18} color="white" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                className="p-2 rounded-full"
                style={{
                  backgroundColor: colors.error + "20",
                  shadowColor: colors.error,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.2,
                  shadowRadius: 4,
                  elevation: 4,
                }}
                onPress={() => handleDeleteTask(item._id)}
              >
                <Ionicons name="trash" size={18} color={colors.error} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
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
              <View
                className="w-8 h-8 rounded-full items-center justify-center mr-3"
                style={{ backgroundColor: colors.primaryLight }}
              >
                <Ionicons name="list" size={18} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text
                  className="text-base font-semibold"
                  style={{ color: colors.text }}
                >
                  Tasks
                </Text>
                <Text
                  className="text-xs mt-0.5"
                  style={{ color: colors.textSecondary }}
                >
                  Manage your plant care tasks
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setShowCreateModal(true)}
              className="p-2 rounded-full"
              style={{ backgroundColor: colors.primary }}
            >
              <Ionicons name="add" size={18} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <FlatList
        data={tasks}
        renderItem={renderTaskItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingBottom: 32 }}
        ListHeaderComponent={
          <View>
            {/* Search & Filters Card */}
            <View className="mx-6 mt-4">
              <View
                className="rounded-2xl shadow-sm border overflow-hidden"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }}
              >
                <View className="px-4 py-4">
                  <View className="flex-row items-center mb-4">
                    <Ionicons name="filter" size={18} color={colors.primary} />
                    <Text
                      className="text-base font-semibold ml-2"
                      style={{ color: colors.text }}
                    >
                      Search & Filters
                    </Text>
                  </View>

                  {/* Search Bar */}
                  <View
                    className="flex-row items-center p-3 rounded-xl mb-4"
                    style={{ backgroundColor: colors.surfaceSecondary }}
                  >
                    <Ionicons name="search" size={18} color={colors.primary} />
                    <TextInput
                      className="flex-1 ml-3"
                      placeholder="Search tasks..."
                      placeholderTextColor={colors.textSecondary}
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      style={{ color: colors.text }}
                    />
                  </View>

                  {/* Category Filter */}
                  <View className="mb-4">
                    <Text
                      className="text-sm font-medium mb-2"
                      style={{ color: colors.textSecondary }}
                    >
                      Category
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      className="mb-2"
                    >
                      {[
                        "all",
                        "watering",
                        "fertilizing",
                        "pruning",
                        "repotting",
                        "pest-control",
                        "harvesting",
                        "planting",
                        "maintenance",
                        "other",
                      ].map((cat) => (
                        <TouchableOpacity
                          key={cat}
                          className={`mr-2 px-3 py-2 rounded-full border`}
                          style={{
                            backgroundColor:
                              selectedCategory === cat
                                ? colors.primary
                                : colors.surfaceSecondary,
                            borderColor:
                              selectedCategory === cat
                                ? colors.primary
                                : colors.border,
                          }}
                          onPress={() => setSelectedCategory(cat)}
                        >
                          <Text
                            className="text-sm font-medium"
                            style={{
                              color:
                                selectedCategory === cat
                                  ? "white"
                                  : colors.textSecondary,
                            }}
                          >
                            {cat === "all"
                              ? "All"
                              : cat.charAt(0).toUpperCase() + cat.slice(1)}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>

                  {/* Status Filter */}
                  <View>
                    <Text
                      className="text-sm font-medium mb-2"
                      style={{ color: colors.textSecondary }}
                    >
                      Status
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                    >
                      {["all", "pending", "in-progress", "completed", "cancelled"].map(
                        (status) => (
                          <TouchableOpacity
                            key={status}
                            className={`mr-2 px-3 py-2 rounded-full border`}
                            style={{
                              backgroundColor:
                                selectedStatus === status
                                  ? getStatusColor(status)
                                  : colors.surfaceSecondary,
                              borderColor:
                                selectedStatus === status
                                  ? getStatusColor(status)
                                  : colors.border,
                            }}
                            onPress={() => setSelectedStatus(status)}
                          >
                            <Text
                              className="text-sm font-medium"
                              style={{
                                color:
                                  selectedStatus === status
                                    ? "white"
                                    : colors.textSecondary,
                              }}
                            >
                              {status === "all"
                                ? "All"
                                : status.charAt(0).toUpperCase() + status.slice(1)}
                            </Text>
                          </TouchableOpacity>
                        )
                      )}
                    </ScrollView>
                  </View>
                </View>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View className="flex-1 justify-center items-center py-8">
              <ActivityIndicator size="large" color={colors.primary} />
              <Text className="mt-4" style={{ color: colors.textSecondary }}>
                Loading tasks...
              </Text>
            </View>
          ) : (
            <View className="mx-6 mt-4">
              <View
                className="rounded-2xl shadow-sm border overflow-hidden p-8"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }}
              >
                <View className="items-center">
                  <View
                    className="w-16 h-16 rounded-full items-center justify-center mb-4"
                    style={{ backgroundColor: colors.primaryLight }}
                  >
                    <Ionicons name="list" size={32} color={colors.primary} />
                  </View>
                  <Text
                    className="text-lg font-semibold mb-2 text-center"
                    style={{ color: colors.text }}
                  >
                    No tasks found
                  </Text>
                  <Text
                    className="text-center"
                    style={{ color: colors.textSecondary }}
                  >
                    {searchQuery ||
                    selectedCategory !== "all" ||
                    selectedStatus !== "all"
                      ? "Try adjusting your filters"
                      : "Create your first task to get started"}
                  </Text>
                </View>
              </View>
            </View>
          )
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />

      {/* Create Task Modal */}
      <CreateTaskModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onTaskCreated={handleTaskCreated}
      />
    </View>
  );
}
