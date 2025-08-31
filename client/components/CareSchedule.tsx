import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore, ThemeColors } from "../stores/themeStore";
import { router, useFocusEffect } from "expo-router";
import api from "../services/api";
import CreateTaskModal from "./CreateTaskModal";
import notificationService from "../services/notificationService";

interface CareTask {
  id: string;
  type: "watering" | "fertilizing" | "pruning" | "repotting";
  plantName: string;
  dueDate: Date | string; // Allow both Date and string
  completed: boolean;
  isOverdue?: boolean;
  daysOverdue?: number;
  priority?: "high" | "normal";
}

interface CustomTask {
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
    imageUrl?: string;
  };
  location: string;
  estimatedDuration: number;
  tags: string[];
}

interface CareScheduleProps {
  tasks: CareTask[];
  onTaskComplete: (taskId: string) => void;
  onTaskCreated?: () => void;
}

export const CareSchedule: React.FC<CareScheduleProps> = ({
  tasks,
  onTaskComplete,
  onTaskCreated,
}) => {
  const { colors } = useThemeStore();
  const [customTasks, setCustomTasks] = useState<CustomTask[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCustomTasks();
  }, [tasks]);

  // Reload tasks when component comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadCustomTasks();
    }, [])
  );

  const loadCustomTasks = async () => {
    try {
      const response = await api.getAllTasks({
        status: "pending",
        due: "today",
      });
      console.log("Today's custom tasks response:", response);
      if (response.success) {
        const tasksData = response.data || [];
        // Filter out tasks that match plant care tasks to avoid duplicates
        const plantTaskIds = tasks.map((task) => task.id.split("_")[0]); // Get just the plant ID part
        const uniqueTasks = tasksData.filter((task: CustomTask) => {
          // If task has a plantId, check if it matches any plant care task
          if (task.plantId) {
            return !plantTaskIds.includes(task.plantId._id);
          }
          // If no plantId, it's a custom task without a plant reference
          return true;
        });
        setCustomTasks(uniqueTasks);
      } else {
        setCustomTasks([]);
      }
    } catch (error) {
      console.error("Error loading custom tasks:", error);
      setCustomTasks([]);
    }
  };

  const handleCreateTask = () => {
    setShowCreateModal(true);
  };

  const handleTaskCreated = () => {
    loadCustomTasks();
    // Call the parent handler if provided
    if (onTaskCreated) {
      onTaskCreated();
    }
  };

  const handleCompleteCustomTask = async (taskId: string) => {
    try {
      setLoading(true);
      const response = await api.completeCustomTask(taskId);
      if (response.success) {
        await loadCustomTasks();

        // Send notification for task completion
        const task = customTasks.find((t) => t._id === taskId);
        if (task) {
          await notificationService.sendLocalNotification({
            type: "task_reminder",
            message: `Great job! You completed "${task.title}"`,
            severity: "low",
            data: { taskId, taskTitle: task.title },
          });
        }
      }
    } catch (error) {
      console.error("Error completing task:", error);
      Alert.alert("Error", "Failed to complete task");
    } finally {
      setLoading(false);
    }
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
  const getTaskIcon = (type: string) => {
    switch (type) {
      case "watering":
        return "water";
      case "fertilizing":
        return "leaf";
      case "pruning":
        return "cut";
      case "repotting":
        return "git-branch";
      default:
        return "checkmark-circle";
    }
  };

  const getTaskColor = (type: string) => {
    switch (type) {
      case "watering":
        return "#3b82f6";
      case "fertilizing":
        return "#f59e0b";
      case "pruning":
        return "#ef4444";
      case "repotting":
        return "#8b5cf6";
      default:
        return "#6b7280";
    }
  };

  const getTaskText = (type: string) => {
    switch (type) {
      case "watering":
        return "Water";
      case "fertilizing":
        return "Fertilize";
      case "pruning":
        return "Prune";
      case "repotting":
        return "Repot";
      default:
        return "Care";
    }
  };

  const formatDueDate = (
    dueDate: Date | string,
    isOverdue?: boolean,
    daysOverdue?: number
  ) => {
    try {
      const date = typeof dueDate === "string" ? new Date(dueDate) : dueDate;
      if (isNaN(date.getTime())) {
        return "Invalid date";
      }

      if (isOverdue && daysOverdue !== undefined) {
        if (daysOverdue === 1) {
          return `Overdue by ${daysOverdue} day`;
        } else {
          return `Overdue by ${daysOverdue} days`;
        }
      }

      return date.toLocaleDateString();
    } catch (error) {
      return "Invalid date";
    }
  };

  return (
    <View
      className="rounded-2xl shadow-sm border overflow-hidden"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
      }}
    >
      <View className="px-4 py-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center flex-1">
            <Ionicons name="calendar" size={18} color={colors.primary} />
            <Text
              className="text-base font-semibold ml-2"
              style={{ color: colors.text }}
            >
              Tasks & Overdue
            </Text>
          </View>
          <View className="flex-row items-center space-x-2">
            <TouchableOpacity
              className="flex-row items-center px-3 py-1.5 rounded-full"
              style={{ backgroundColor: colors.surfaceSecondary }}
              onPress={() => router.push("/tasks")}
            >
              <Ionicons name="list" size={16} color={colors.primary} />
              <Text
                className="text-sm font-medium ml-1.5"
                style={{ color: colors.primary }}
              >
                View All
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center px-3 py-1.5 rounded-full"
              style={{ backgroundColor: colors.primary }}
              onPress={handleCreateTask}
            >
              <Ionicons name="add" size={16} color="white" />
              <Text className="text-sm font-medium text-white ml-1.5">
                New Task
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {tasks.length === 0 && customTasks.length === 0 ? (
        <View className="px-4 py-8 items-center">
          <View
            className="w-16 h-16 rounded-full items-center justify-center mb-3"
            style={{ backgroundColor: colors.surfaceSecondary }}
          >
            <Ionicons
              name="calendar-outline"
              size={32}
              color={colors.textSecondary}
            />
          </View>
          <Text
            className="text-base font-medium mb-1"
            style={{ color: colors.text }}
          >
            No tasks for today
          </Text>
          <Text
            className="text-sm text-center"
            style={{ color: colors.textSecondary }}
          >
            You&apos;re all caught up!
          </Text>
        </View>
      ) : (
        <View className="px-4 pb-4">
          <View className="space-y-3">
            {tasks.map((task, index) => (
              <TouchableOpacity
                key={`${task.id}-${index}`}
                className={`p-3 rounded-xl flex-row items-center ${
                  task.completed ? "opacity-60" : ""
                }`}
                style={{
                  backgroundColor:
                    task.isOverdue && !task.completed
                      ? colors.errorLight
                      : colors.surfaceSecondary,
                  borderLeftWidth: 3,
                  borderLeftColor:
                    task.isOverdue && !task.completed
                      ? colors.error
                      : task.completed
                      ? colors.success
                      : colors.primary,
                }}
                onPress={() => !task.completed && onTaskComplete(task.id)}
              >
                <View
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                  style={{
                    backgroundColor: task.completed
                      ? colors.successLight
                      : task.isOverdue
                      ? colors.errorLight
                      : colors.primaryLight,
                  }}
                >
                  <Ionicons
                    name={
                      task.isOverdue && !task.completed
                        ? "warning"
                        : getTaskIcon(task.type)
                    }
                    size={20}
                    color={
                      task.completed
                        ? colors.success
                        : task.isOverdue
                        ? colors.error
                        : colors.primary
                    }
                  />
                </View>

                <View className="flex-1">
                  <View className="flex-row items-center">
                    <Text
                      className={`font-semibold ${
                        task.completed ? "line-through" : ""
                      }`}
                      style={{
                        color: task.completed
                          ? colors.textSecondary
                          : task.isOverdue
                          ? colors.error
                          : colors.text,
                      }}
                    >
                      {getTaskText(task.type)} {task.plantName}
                    </Text>
                    {task.isOverdue && !task.completed && (
                      <View
                        className="ml-2 px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: colors.errorLight }}
                      >
                        <Text
                          className="text-xs font-semibold"
                          style={{ color: colors.error }}
                        >
                          URGENT
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text
                    className="text-sm mt-0.5"
                    style={{
                      color: task.completed
                        ? colors.textSecondary
                        : task.isOverdue
                        ? colors.error
                        : colors.textSecondary,
                    }}
                  >
                    {task.isOverdue ? "Overdue: " : "Due: "}
                    {formatDueDate(
                      task.dueDate,
                      task.isOverdue,
                      task.daysOverdue
                    )}
                  </Text>
                </View>

                {task.completed ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={24}
                    color={colors.success}
                  />
                ) : (
                  <TouchableOpacity
                    className="w-8 h-8 rounded-full items-center justify-center"
                    style={{
                      backgroundColor: task.isOverdue
                        ? colors.error
                        : colors.success,
                      opacity: task.completed ? 0.6 : 1,
                    }}
                    onPress={() => onTaskComplete(task.id)}
                  >
                    <Ionicons
                      name={task.isOverdue ? "checkmark-circle" : "checkmark"}
                      size={task.isOverdue ? 18 : 16}
                      color="white"
                    />
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Custom Tasks */}
      {customTasks.length > 0 && (
        <View className="px-4 pb-4">
          <View className="flex-row items-center mb-3">
            <Ionicons name="list" size={18} color={colors.primary} />
            <Text
              className="text-base font-semibold ml-2"
              style={{ color: colors.text }}
            >
              Custom Tasks
            </Text>
          </View>
          <View className="space-y-3">
            {customTasks.map((task, index) => (
              <View
                key={`${task._id}-${index}`}
                className="p-3 rounded-xl flex-row items-center"
                style={{
                  backgroundColor: task.isOverdue
                    ? colors.errorLight
                    : colors.surfaceSecondary,
                  borderLeftWidth: 3,
                  borderLeftColor: task.isOverdue
                    ? colors.error
                    : getPriorityColor(task.priority),
                }}
              >
                <View className="flex-1 flex-row items-center">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{
                      backgroundColor: task.isOverdue
                        ? colors.errorLight
                        : colors.primaryLight,
                    }}
                  >
                    <Ionicons
                      name={getCategoryIcon(task.category) as any}
                      size={20}
                      color={task.isOverdue ? colors.error : colors.primary}
                    />
                  </View>
                  <View className="flex-1">
                    <Text
                      className="text-sm font-semibold"
                      style={{
                        color: task.isOverdue ? colors.error : colors.text,
                      }}
                      numberOfLines={1}
                    >
                      {task.title}
                    </Text>
                    <View className="flex-row items-center mt-0.5">
                      <Text
                        className="text-xs"
                        style={{ color: colors.textSecondary }}
                      >
                        {task.category}
                      </Text>
                      <View
                        className="w-1 h-1 rounded-full mx-2"
                        style={{ backgroundColor: colors.textSecondary }}
                      />
                      <View
                        className="px-1.5 py-0.5 rounded-full"
                        style={{
                          backgroundColor: `${getPriorityColor(
                            task.priority
                          )}20`,
                        }}
                      >
                        <Text
                          className="text-xs capitalize"
                          style={{ color: getPriorityColor(task.priority) }}
                        >
                          {task.priority}
                        </Text>
                      </View>
                    </View>
                    {task.isOverdue && (
                      <Text
                        className="text-xs font-medium mt-1"
                        style={{ color: colors.error }}
                      >
                        Overdue by {task.daysOverdue} days
                      </Text>
                    )}
                  </View>
                </View>
                {task.status === "pending" && (
                  <TouchableOpacity
                    className="w-8 h-8 rounded-full items-center justify-center ml-2"
                    style={{
                      backgroundColor: task.isOverdue
                        ? colors.error
                        : colors.success,
                    }}
                    onPress={() => handleCompleteCustomTask(task._id)}
                    disabled={loading}
                  >
                    <Ionicons name="checkmark" size={16} color="white" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Create Task Modal */}
      <CreateTaskModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onTaskCreated={handleTaskCreated}
      />
    </View>
  );
};
