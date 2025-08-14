import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../stores/themeStore";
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
  }, []);

  // Reload tasks when component comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadCustomTasks();
    }, [])
  );

  const loadCustomTasks = async () => {
    try {
      const response = await api.getTodayTasks();
      console.log("Today's tasks response:", response);
      if (response.success) {
        const tasksData = response.data?.tasks || response.data || [];
        // Ensure unique tasks to prevent duplicate key errors
        const uniqueTasks = Array.isArray(tasksData)
          ? tasksData.filter(
              (task, index, self) =>
                index === self.findIndex((t) => t._id === task._id)
            )
          : [];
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
    <View className="bg-white rounded-lg shadow-sm border border-gray-200">
      <View className="p-4 border-b border-gray-200 flex-row items-center justify-between">
        <View className="flex-row items-center flex-1 mr-2">
          <Ionicons name="calendar" size={20} color={colors.primary} />
          <Text
            className="text-lg font-bold ml-2"
            style={{ color: colors.text }}
          >
            Tasks & Overdue
          </Text>
        </View>
        <View className="flex-row items-center flex-shrink-0">
          <TouchableOpacity
            className="flex-row items-center px-2 py-1 rounded-full mr-2"
            style={{ backgroundColor: colors.primaryLight }}
            onPress={() => router.push("/tasks")}
          >
            <Ionicons name="list" size={14} color={colors.primary} />
            <Text
              className="text-xs font-medium ml-1"
              style={{ color: colors.primary }}
            >
              View All
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center px-2 py-1 rounded-full"
            style={{ backgroundColor: colors.primary }}
            onPress={handleCreateTask}
          >
            <Ionicons name="add" size={14} color="white" />
            <Text className="text-white text-xs font-medium ml-1">
              New Task
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {tasks.length === 0 && customTasks.length === 0 ? (
        <View className="p-6 items-center">
          <Ionicons
            name="calendar-outline"
            size={48}
            color={colors.textSecondary}
          />
          <Text className="text-gray-600 mt-2" style={{ color: colors.text }}>
            No tasks for today
          </Text>
          <Text
            className="text-gray-500 text-sm mt-1"
            style={{ color: colors.textSecondary }}
          >
            You&apos;re all caught up!
          </Text>
        </View>
      ) : (
        <View>
          {tasks.map((task, index) => (
            <TouchableOpacity
              key={`${task.id}-${index}`}
              className={`p-4 border-b border-gray-100 flex-row items-center ${
                task.completed ? "opacity-50" : ""
              } ${
                task.isOverdue && !task.completed
                  ? "bg-red-50 border-l-4 border-l-red-500"
                  : ""
              }`}
              onPress={() => !task.completed && onTaskComplete(task.id)}
            >
              <View
                className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
                  task.completed
                    ? "bg-green-100"
                    : task.isOverdue
                    ? "bg-red-100"
                    : "bg-gray-100"
                }`}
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
                      ? "#22c55e"
                      : task.isOverdue
                      ? "#ef4444"
                      : getTaskColor(task.type)
                  }
                />
              </View>

              <View className="flex-1">
                <View className="flex-row items-center">
                  <Text
                    className={`font-semibold ${
                      task.completed
                        ? "text-gray-500 line-through"
                        : task.isOverdue
                        ? "text-red-800"
                        : "text-gray-800"
                    }`}
                  >
                    {getTaskText(task.type)} {task.plantName}
                  </Text>
                  {task.isOverdue && !task.completed && (
                    <View className="ml-2 px-2 py-1 bg-red-100 rounded-full">
                      <Text className="text-xs font-bold text-red-700">
                        URGENT
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  className={`text-sm ${
                    task.completed
                      ? "text-gray-500"
                      : task.isOverdue
                      ? "text-red-600 font-semibold"
                      : "text-gray-500"
                  }`}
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
                <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
              ) : (
                <TouchableOpacity
                  className={`w-8 h-8 rounded-full items-center justify-center ${
                    task.isOverdue ? "bg-red-500" : "bg-green-500"
                  }`}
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
      )}

      {/* Custom Tasks */}
      {customTasks.length > 0 && (
        <View className="p-4 border-t border-gray-200">
          <Text className="text-base font-semibold text-gray-700 mb-3">
            Custom Tasks
          </Text>
          {customTasks.map((task, index) => (
            <View
              key={`${task._id}-${index}`}
              className="flex-row items-center justify-between p-3 mb-2 rounded-lg"
              style={{
                backgroundColor: task.isOverdue ? "#FEF2F2" : "#F9FAFB",
                borderLeftWidth: 4,
                borderLeftColor: getPriorityColor(task.priority),
              }}
            >
              <View className="flex-1 flex-row items-center">
                <View
                  className="w-8 h-8 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: colors.primaryLight }}
                >
                  <Ionicons
                    name={getCategoryIcon(task.category) as any}
                    size={16}
                    color={colors.primary}
                  />
                </View>
                <View className="flex-1">
                  <Text
                    className="text-sm font-medium"
                    style={{ color: colors.text }}
                    numberOfLines={1}
                  >
                    {task.title}
                  </Text>
                  <Text
                    className="text-xs"
                    style={{ color: colors.textSecondary }}
                  >
                    {task.category} • {task.priority}
                  </Text>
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
                  className="ml-3 p-2 rounded-full"
                  style={{ backgroundColor: colors.success }}
                  onPress={() => handleCompleteCustomTask(task._id)}
                  disabled={loading}
                >
                  <Ionicons name="checkmark" size={16} color="white" />
                </TouchableOpacity>
              )}
            </View>
          ))}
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
