import AsyncStorage from "@react-native-async-storage/async-storage";

// Dynamic server URL detection
const getServerUrl = () => {
  // For development, try different IPs based on environment
  // In production, this would be your actual server URL
  return "http://10.184.223.128:3000/api"; // Android emulator default
};

// Use the correct localhost URL for React Native development
const API_BASE_URL = getServerUrl();
// const API_BASE_URL = "http://localhost:3000/api"; // For iOS simulator
// const API_BASE_URL = "http://192.168.1.XXX:3000/api"; // For physical device (replace with your IP)

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Get auth token from storage
  async getToken() {
    try {
      const token = await AsyncStorage.getItem("authToken");
      console.log("API: getToken - token found:", !!token);
      return token;
    } catch (error) {
      console.error("API: getToken - error:", error);
      return null;
    }
  }

  // Set auth token in storage
  async setToken(token) {
    try {
      console.log("API: setToken - setting token:", !!token);
      await AsyncStorage.setItem("authToken", token);
    } catch (error) {
      console.error("API: setToken - error:", error);
    }
  }

  // Remove auth token from storage
  async removeToken() {
    try {
      console.log("API: removeToken - removing token");
      await AsyncStorage.removeItem("authToken");
    } catch (error) {
      console.error("API: removeToken - error:", error);
    }
  }

  // Make API request with authentication
  async request(method, endpoint, body = null, retryCount = 0) {
    const maxRetries = 3;
    const token = await this.getToken();
    const url = `${this.baseURL}${endpoint}`;

    console.log(`API: request - ${method} ${url}`, {
      body,
      hasToken: !!token,
      retryCount,
    });

    // If no token and endpoint requires auth, wait briefly and retry
    if (!token && endpoint !== "/auth/login" && endpoint !== "/auth/register") {
      if (retryCount < maxRetries) {
        console.log(
          `API: No token found, waiting and retrying... (attempt ${
            retryCount + 1
          })`
        );
        await new Promise((resolve) =>
          setTimeout(resolve, 500 * Math.pow(2, retryCount))
        ); // Exponential backoff
        return this.request(method, endpoint, body, retryCount + 1);
      } else {
        console.error("API: Max retries reached waiting for token");
        throw new Error("Authentication required");
      }
    }

    const config = {
      method,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
        Expires: "0",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      ...(body && { body: JSON.stringify(body) }),
    };

    try {
      const response = await fetch(url, config);
      console.log(`API: response - ${method} ${url}`, {
        status: response.status,
      });

      const data = await response.json();
      console.log(`API: response data - ${method} ${url}`, data);

      if (!response.ok) {
        // If unauthorized and not already retrying, try to get a new token
        if (response.status === 401 && retryCount < maxRetries) {
          console.log("API: Unauthorized, retrying with new token...");
          await new Promise((resolve) => setTimeout(resolve, 500)); // Wait a bit
          return this.request(method, endpoint, body, retryCount + 1);
        }

        console.error(`API: request failed - ${method} ${url}`, {
          status: response.status,
          data,
        });
        throw new Error(data.message || "API request failed");
      }

      return data;
    } catch (error) {
      console.error(`API: request error - ${method} ${url}`, error);

      // If network error and not already at max retries, retry
      if (error.message.includes("Network") && retryCount < maxRetries) {
        console.log(
          `API: Network error, retrying... (attempt ${retryCount + 1})`
        );
        await new Promise((resolve) =>
          setTimeout(resolve, 500 * Math.pow(2, retryCount))
        ); // Exponential backoff
        return this.request(method, endpoint, body, retryCount + 1);
      }

      throw error;
    }
  }

  // Authentication endpoints
  async register(userData) {
    console.log("API: register - userData:", userData);
    return this.request("POST", "/auth/register", userData);
  }

  async login(credentials) {
    console.log("API: login - credentials:", credentials);
    const response = await this.request("POST", "/auth/login", credentials);

    if (response.success && response.data.token) {
      console.log("API: login - setting token");
      await this.setToken(response.data.token);
    }

    return response;
  }

  async logout() {
    console.log("API: logout");
    await this.removeToken();
    return this.request("POST", "/auth/logout");
  }

  async getCurrentUser() {
    console.log("API: getCurrentUser");
    return this.request("GET", "/auth/me");
  }

  async updateProfile(profileData) {
    console.log("API: updateProfile - profileData:", profileData);
    return this.request("PUT", "/auth/profile", profileData);
  }

  // Plant endpoints
  async getPlants() {
    console.log("API: getPlants");
    return this.request("GET", "/plants");
  }

  async getPlant(id) {
    console.log("API: getPlant - id:", id);
    return this.request("GET", `/plants/${id}`);
  }

  async createPlant(plantData) {
    console.log("API: createPlant - plantData:", plantData);
    return this.request("POST", "/plants", plantData);
  }

  async updatePlant(id, plantData) {
    console.log("API: updatePlant - id:", id, "plantData:", plantData);
    return this.request("PUT", `/plants/${id}`, plantData);
  }

  async deletePlant(id) {
    console.log("API: deletePlant - id:", id);
    return this.request("DELETE", `/plants/${id}`);
  }

  async waterPlant(id, notes = "") {
    console.log("API: waterPlant - id:", id, "notes:", notes);
    return this.request("POST", `/plants/${id}/water`, { notes });
  }

  async fertilizePlant(id, notes = "") {
    console.log("API: fertilizePlant - id:", id, "notes:", notes);
    return this.request("POST", `/plants/${id}/fertilize`, { notes });
  }

  async updatePlantHealth(id, status, notes = "") {
    console.log(
      "API: updatePlantHealth - id:",
      id,
      "status:",
      status,
      "notes:",
      notes
    );
    return this.request("PUT", `/plants/${id}/health`, { status, notes });
  }

  // Community Posts
  async getCommunityPosts(page = 1, limit = 20, tag = null, author = null) {
    try {
      console.log("API: getCommunityPosts", { page, limit, tag, author });
      let url = `/community/posts?page=${page}&limit=${limit}`;
      if (tag) url += `&tag=${tag}`;
      if (author) url += `&author=${author}`;
      const response = await this.request("GET", url);
      return response;
    } catch (error) {
      throw new Error("Failed to fetch community posts");
    }
  }

  async getPost(postId) {
    try {
      console.log("API: getPost - postId:", postId);
      const response = await this.request("GET", `/community/posts/${postId}`);
      return response;
    } catch (error) {
      throw new Error("Failed to fetch post");
    }
  }

  async createPost(content, imageUrl = null, tags = [], plantReference = null) {
    try {
      console.log("API: createPost", {
        content,
        imageUrl,
        tags,
        plantReference,
      });
      const response = await this.request("POST", "/community/posts", {
        content,
        imageUrl,
        tags,
        plantReference,
      });
      return response;
    } catch (error) {
      throw new Error("Failed to create post");
    }
  }

  async updatePost(postId, data) {
    try {
      console.log("API: updatePost", { postId, data });
      const response = await this.request(
        "PUT",
        `/community/posts/${postId}`,
        data
      );
      return response;
    } catch (error) {
      throw new Error("Failed to update post");
    }
  }

  async deletePost(postId) {
    try {
      console.log("API: deletePost - postId:", postId);
      const response = await this.request(
        "DELETE",
        `/community/posts/${postId}`
      );
      return response;
    } catch (error) {
      throw new Error("Failed to delete post");
    }
  }

  async likePost(postId) {
    try {
      console.log("API: likePost - postId:", postId);
      const response = await this.request(
        "POST",
        `/community/posts/${postId}/like`
      );
      return response;
    } catch (error) {
      throw new Error("Failed to like post");
    }
  }

  async addComment(postId, content) {
    try {
      console.log("API: addComment", { postId, content });
      const response = await this.request(
        "POST",
        `/community/posts/${postId}/comments`,
        { content }
      );
      return response;
    } catch (error) {
      throw new Error("Failed to add comment");
    }
  }

  async deleteComment(postId, commentId) {
    try {
      console.log("API: deleteComment", { postId, commentId });
      const response = await this.request(
        "DELETE",
        `/community/posts/${postId}/comments/${commentId}`
      );
      return response;
    } catch (error) {
      throw new Error("Failed to delete comment");
    }
  }

  // Events
  async getEvents(page = 1, limit = 20, category = null, status = null) {
    try {
      console.log("API: getEvents", { page, limit, category, status });
      let url = `/community/events?page=${page}&limit=${limit}`;
      if (category) url += `&category=${category}`;
      if (status) url += `&status=${status}`;
      const response = await this.request("GET", url);
      return response;
    } catch (error) {
      throw new Error("Failed to fetch events");
    }
  }

  async getEvent(eventId) {
    try {
      console.log("API: getEvent - eventId:", eventId);
      const response = await this.request(
        "GET",
        `/community/events/${eventId}`
      );
      return response;
    } catch (error) {
      throw new Error("Failed to fetch event");
    }
  }

  async createEvent(data) {
    try {
      console.log("API: createEvent", data);
      const response = await this.request("POST", "/community/events", data);
      return response;
    } catch (error) {
      throw new Error("Failed to create event");
    }
  }

  async updateEvent(eventId, data) {
    try {
      console.log("API: updateEvent", { eventId, data });
      const response = await this.request(
        "PUT",
        `/community/events/${eventId}`,
        data
      );
      return response;
    } catch (error) {
      throw new Error("Failed to update event");
    }
  }

  async deleteEvent(eventId) {
    try {
      console.log("API: deleteEvent - eventId:", eventId);
      const response = await this.request(
        "DELETE",
        `/community/events/${eventId}`
      );
      return response;
    } catch (error) {
      throw new Error("Failed to delete event");
    }
  }

  async attendEvent(eventId) {
    try {
      console.log("API: attendEvent - eventId:", eventId);
      const response = await this.request(
        "POST",
        `/community/events/${eventId}/attend`
      );
      return response;
    } catch (error) {
      throw new Error("Failed to attend event");
    }
  }

  // Seed data methods (for testing)
  async createSamplePosts() {
    try {
      console.log("API: createSamplePosts");
      const response = await this.request("POST", "/community/seed/posts");
      return response;
    } catch (error) {
      throw new Error("Failed to create sample posts");
    }
  }

  async createSampleEvents() {
    try {
      console.log("API: createSampleEvents");
      const response = await this.request("POST", "/community/seed/events");
      return response;
    } catch (error) {
      throw new Error("Failed to create sample events");
    }
  }

  // Weather
  async getCurrentWeather(lat, lon, city) {
    try {
      console.log("API: getCurrentWeather", { lat, lon, city });
      let url = "/weather/current";
      const params = new URLSearchParams();

      if (lat && lon) {
        params.append("lat", lat);
        params.append("lon", lon);
      }
      if (city) {
        params.append("city", city);
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await this.request("GET", url);
      return response;
    } catch (error) {
      throw new Error("Failed to fetch weather data");
    }
  }

  async getWeatherForecast(lat = null, lon = null, days = 7) {
    try {
      console.log("API: getWeatherForecast", { lat, lon, days });
      let url = "/weather/forecast";
      const params = new URLSearchParams();

      if (lat && lon) {
        params.append("lat", lat);
        params.append("lon", lon);
      }
      if (days) {
        params.append("days", days);
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await this.request("GET", url);
      return response;
    } catch (error) {
      throw new Error("Failed to fetch weather forecast");
    }
  }

  async getWeatherAlerts(lat = null, lon = null) {
    try {
      console.log("API: getWeatherAlerts", { lat, lon });
      let url = "/weather/alerts";
      const params = new URLSearchParams();

      if (lat && lon) {
        params.append("lat", lat);
        params.append("lon", lon);
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await this.request("GET", url);
      return response;
    } catch (error) {
      throw new Error("Failed to fetch weather alerts");
    }
  }

  async getGardeningRecommendations(lat = null, lon = null) {
    try {
      console.log("API: getGardeningRecommendations", { lat, lon });
      let url = "/weather/recommendations";
      const params = new URLSearchParams();

      if (lat && lon) {
        params.append("lat", lat);
        params.append("lon", lon);
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await this.request("GET", url);
      return response;
    } catch (error) {
      throw new Error("Failed to fetch gardening recommendations");
    }
  }

  // Tasks
  async getTodayTasks() {
    try {
      console.log("API: getTodayTasks");
      const timestamp = Date.now();
      const response = await this.request(
        "GET",
        `/plants/tasks/today?_t=${timestamp}`
      );
      return response;
    } catch (error) {
      throw new Error("Failed to fetch today's tasks");
    }
  }

  async getUpcomingTasks() {
    try {
      console.log("API: getUpcomingTasks");
      const response = await this.request("GET", "/tasks/upcoming");
      return response;
    } catch (error) {
      throw new Error("Failed to fetch upcoming tasks");
    }
  }

  async getAllTasks(params = {}) {
    try {
      console.log("API: getAllTasks", params);
      const queryString = new URLSearchParams(params).toString();
      const url = `/tasks?${queryString}`;

      // Force fresh data by adding timestamp
      const timestamp = Date.now();
      const freshUrl = queryString
        ? `${url}&_t=${timestamp}`
        : `${url}?_t=${timestamp}`;

      const response = await this.request("GET", freshUrl);
      return response;
    } catch (error) {
      throw new Error("Failed to fetch tasks");
    }
  }

  async getTask(id) {
    try {
      console.log("API: getTask", id);
      const response = await this.request("GET", `/tasks/${id}`);
      return response;
    } catch (error) {
      throw new Error("Failed to fetch task");
    }
  }

  async createTask(taskData) {
    try {
      console.log("API: createTask", taskData);
      const response = await this.request("POST", "/tasks", taskData);
      return response;
    } catch (error) {
      throw new Error("Failed to create task");
    }
  }

  async updateTask(id, taskData) {
    try {
      console.log("API: updateTask", id, taskData);
      const response = await this.request("PUT", `/tasks/${id}`, taskData);
      return response;
    } catch (error) {
      throw new Error("Failed to update task");
    }
  }

  async completeCustomTask(id, data = {}) {
    try {
      console.log("API: completeCustomTask", id, data);
      const response = await this.request("PUT", `/tasks/${id}/complete`, data);
      return response;
    } catch (error) {
      throw new Error("Failed to complete task");
    }
  }

  async updateTaskStatus(id, status) {
    try {
      console.log("API: updateTaskStatus", id, status);
      const response = await this.request("PUT", `/tasks/${id}/status`, {
        status,
      });
      return response;
    } catch (error) {
      throw new Error("Failed to update task status");
    }
  }

  // Update notification token
  async updateNotificationToken(token) {
    try {
      console.log("API: updateNotificationToken", token);
      const response = await this.request("POST", "/users/notification-token", {
        token,
      });
      return response;
    } catch (error) {
      throw new Error("Failed to update notification token");
    }
  }

  async deleteTask(id) {
    try {
      console.log("API: deleteTask", id);
      const response = await this.request("DELETE", `/tasks/${id}`);
      return response;
    } catch (error) {
      throw new Error("Failed to delete task");
    }
  }

  async getTaskStats() {
    try {
      console.log("API: getTaskStats");
      const response = await this.request("GET", "/tasks/stats/overview");
      return response;
    } catch (error) {
      throw new Error("Failed to fetch task statistics");
    }
  }

  async completeTask(taskId) {
    try {
      console.log("API: completeTask - taskId:", taskId);
      const response = await this.request(
        "PUT",
        `/plants/tasks/${taskId}/complete`
      );
      return response;
    } catch (error) {
      throw new Error("Failed to complete task");
    }
  }

  // User endpoints
  async getUserProfile() {
    console.log("API: getUserProfile");
    return this.request("GET", "/users/profile");
  }

  async getUserStats() {
    console.log("API: getUserStats");
    return this.request("GET", "/users/stats");
  }

  async updateUserPreferences(preferences) {
    console.log("API: updateUserPreferences - preferences:", preferences);
    return this.request("PUT", "/users/preferences", preferences);
  }

  // Identification endpoints
  async getIdentificationHistory() {
    try {
      console.log("API: getIdentificationHistory");
      const response = await this.request("GET", "/identification/history");
      return response;
    } catch (error) {
      throw new Error("Failed to fetch identification history");
    }
  }

  async identifyPlant(imageData) {
    try {
      console.log("API: identifyPlant - imageData:", imageData);
      const response = await this.request(
        "POST",
        "/identification/identify",
        imageData
      );
      return response;
    } catch (error) {
      console.error("API: identifyPlant - error:", error);
      throw new Error("Failed to identify plant");
    }
  }

  async saveIdentifiedPlant(identificationId, plantData) {
    try {
      console.log(
        "API: saveIdentifiedPlant - identificationId:",
        identificationId
      );
      const response = await this.request("POST", "/identification/save", {
        identificationId,
        plantData,
      });
      return response;
    } catch (error) {
      throw new Error("Failed to save identified plant");
    }
  }

  async uploadImage(imageUri) {
    try {
      console.log("API: uploadImage - uploading image from URI:", imageUri);

      // Create form data
      const formData = new FormData();
      formData.append("image", {
        uri: imageUri,
        type: "image/jpeg",
        name: "plant-image.jpg",
      });

      const token = await this.getToken();
      const url = `${this.baseURL}/identification/upload`;
      console.log("API: uploadImage - URL:", url);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
        body: formData,
      });

      console.log("API: uploadImage - response status:", response.status);
      const data = await response.json();
      console.log("API: uploadImage - response data:", data);

      if (!response.ok) {
        throw new Error(data.message || "Failed to upload image");
      }

      return data;
    } catch (error) {
      console.error("API: uploadImage - error:", error);
      throw new Error("Failed to upload image");
    }
  }

  // Stats endpoints
  async getStats() {
    console.log("API: getStats");
    return this.request("GET", "/stats");
  }

  async getPlantStats() {
    console.log("API: getPlantStats");
    return this.request("GET", "/stats/plants");
  }

  async getCareStats(period = "30") {
    console.log("API: getCareStats", { period });
    return this.request("GET", `/stats/care?period=${period}`);
  }

  async getCommunityStats() {
    console.log("API: getCommunityStats");
    return this.request("GET", "/stats/community");
  }

  async saveIdentification(identificationId) {
    try {
      console.log(
        "API: saveIdentification - identificationId:",
        identificationId
      );
      const response = await this.request("POST", "/identification/save", {
        identificationId,
      });
      return response;
    } catch (error) {
      console.error("API: saveIdentification - error:", error);
      throw new Error("Failed to save identification");
    }
  }
}

export default new ApiService();
