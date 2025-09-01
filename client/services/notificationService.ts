import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import api from "./api";

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface NotificationData {
  type: "plant_care" | "weather_alert" | "task_reminder" | "health_alert";
  plantId?: string;
  plantName?: string;
  taskType?: "watering" | "fertilizing" | "pruning" | "repotting";
  weatherType?: "frost" | "heat" | "storm" | "drought";
  severity?: "low" | "medium" | "high" | "urgent";
  message: string;
  data?: any;
}

class NotificationService {
  private expoPushToken: string | null = null;

  // Initialize notification service
  async initialize() {
    try {
      // Check if running in Expo Go
      const isExpoGo = !Device.isDevice && __DEV__;
      if (isExpoGo) {
        console.log("Running in Expo Go - notifications are disabled");
        return false;
      }

      // Request permissions
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.log("Notification permissions not granted");
        return false;
      }

      // Get push token
      if (Device.isDevice) {
        try {
          const token = await Notifications.getExpoPushTokenAsync({
            projectId: "c19719c6-e6fa-4dc7-9622-5244ace3d71e",
          });
          this.expoPushToken = token.data;

          // Save token to backend
          await this.saveTokenToBackend(token.data);

          console.log("Push token:", token.data);
        } catch (error) {
          console.log("Error getting push token:", error);
          // Continue without push notifications
        }
      } else {
        console.log("Must use physical device for Push Notifications");
      }

      // Configure notification channels for Android
      if (Platform.OS === "android") {
        try {
          await this.setupAndroidChannels();
        } catch (error) {
          console.log("Error setting up Android channels:", error);
          // Continue without notification channels
        }
      }

      return true;
    } catch (error) {
      console.error("Error initializing notifications:", error);
      return false;
    }
  }

  // Setup Android notification channels
  private async setupAndroidChannels() {
    await Notifications.setNotificationChannelAsync("plant-care", {
      name: "Plant Care",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
      sound: "default",
    });

    await Notifications.setNotificationChannelAsync("weather-alerts", {
      name: "Weather Alerts",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
      sound: "default",
    });

    await Notifications.setNotificationChannelAsync("task-reminders", {
      name: "Task Reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
      sound: "default",
    });
  }

  // Save push token to backend
  private async saveTokenToBackend(token: string) {
    try {
      await api.updateNotificationToken(token);
    } catch (error) {
      console.error("Error saving notification token:", error);
    }
  }

  // Send local notification
  async sendLocalNotification(notification: NotificationData) {
    try {
      // Check if running in Expo Go
      const isExpoGo = !Device.isDevice && __DEV__;
      if (isExpoGo) {
        console.log("Notification suppressed in Expo Go:", {
          title: this.getNotificationTitle(notification),
          body: notification.message,
        });
        return;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: this.getNotificationTitle(notification),
          body: notification.message,
          data: notification.data || {},
          sound: "default",
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error("Error sending local notification:", error);
    }
  }

  // Schedule notification for future
  async scheduleNotification(
    notification: NotificationData,
    trigger: Notifications.NotificationTriggerInput
  ) {
    try {
      // Check if running in Expo Go
      const isExpoGo = !Device.isDevice && __DEV__;
      if (isExpoGo) {
        console.log("Scheduled notification suppressed in Expo Go:", {
          title: this.getNotificationTitle(notification),
          body: notification.message,
          trigger,
        });
        return;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: this.getNotificationTitle(notification),
          body: notification.message,
          data: notification.data || {},
          sound: "default",
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger,
      });
    } catch (error) {
      console.error("Error scheduling notification:", error);
    }
  }

  // Get appropriate channel ID
  private getChannelId(type: string): string {
    switch (type) {
      case "plant_care":
      case "health_alert":
        return "plant-care";
      case "weather_alert":
        return "weather-alerts";
      case "task_reminder":
        return "task-reminders";
      default:
        return "plant-care";
    }
  }

  // Get notification title based on type
  private getNotificationTitle(notification: NotificationData): string {
    switch (notification.type) {
      case "plant_care":
        return `🌱 ${notification.plantName} needs care`;
      case "weather_alert":
        return `🌤️ Weather Alert`;
      case "task_reminder":
        return `📋 Task Reminder`;
      case "health_alert":
        return `⚠️ Plant Health Alert`;
      default:
        return "GardenGenius";
    }
  }

  // Plant care notifications
  async sendPlantCareNotification(
    plantName: string,
    taskType: string,
    isOverdue: boolean = false
  ) {
    const message = isOverdue
      ? `Your ${plantName} is overdue for ${taskType}. Please care for it soon!`
      : `Time to ${taskType} your ${plantName}`;

    await this.sendLocalNotification({
      type: "plant_care",
      plantName,
      taskType: taskType as any,
      severity: isOverdue ? "urgent" : "medium",
      message,
      data: { plantName, taskType, isOverdue },
    });
  }

  // Weather alert notifications
  async sendWeatherAlertNotification(
    weatherType: string,
    description: string,
    severity: string
  ) {
    await this.sendLocalNotification({
      type: "weather_alert",
      weatherType: weatherType as any,
      severity: severity as any,
      message: description,
      data: { weatherType, severity },
    });
  }

  // Health alert notifications
  async sendHealthAlertNotification(plantName: string, healthStatus: string) {
    const message = `Your ${plantName} needs attention. Current status: ${healthStatus}`;

    await this.sendLocalNotification({
      type: "health_alert",
      plantName,
      severity: "high",
      message,
      data: { plantName, healthStatus },
    });
  }

  // Cancel all scheduled notifications
  async cancelAllNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  // Cancel specific notification
  async cancelNotification(notificationId: string) {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }

  // Get notification settings
  async getNotificationSettings() {
    return await Notifications.getPermissionsAsync();
  }

  // Check if notifications are enabled
  async areNotificationsEnabled(): Promise<boolean> {
    const settings = await this.getNotificationSettings();
    return settings.status === "granted";
  }
}

export default new NotificationService();
