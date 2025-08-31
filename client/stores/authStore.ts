import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  stats?: {
    totalPlants: number;
    healthyPlants: number;
    plantsWatered: number;
    daysStreak: number;
  };
}

interface AuthState {
  user: User | null;
  loading: boolean;
  isInitialized: boolean;
  isAuthLoading: boolean;
  token: string | null;
  hydrated: boolean; // Add hydrated flag

  // Actions
  initialize: () => Promise<void>;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  updateUser: (userData: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
  setToken: (token: string | null) => void;
}

// Global flag to prevent multiple initializations
let isInitializing = false;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,
  isInitialized: false,
  isAuthLoading: true,
  token: null,
  hydrated: false, // Start with false

  initialize: async () => {
    // Prevent multiple simultaneous initializations
    if (isInitializing || get().isInitialized) {
      console.log("AuthStore: Already initializing or initialized, skipping");
      return;
    }

    try {
      console.log("AuthStore: Starting initialization...");
      isInitializing = true;
      set({ loading: true, isAuthLoading: true, token: null, hydrated: false });

      const token = await AsyncStorage.getItem("authToken");
      console.log("AuthStore: Token found:", !!token);

      if (token) {
        try {
          console.log("AuthStore: Validating token with server...");

          // Add timeout to prevent hanging
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

          const response = await fetch(
            "http://10.184.223.128:3000/api/auth/me",
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              signal: controller.signal,
            }
          );

          clearTimeout(timeoutId);

          if (response.ok) {
            const data = await response.json();
            console.log("AuthStore: User authenticated successfully");
            set({
              user: data.data || data.user || data, // Handle different response formats
              token: token,
              loading: false,
              isInitialized: true,
              isAuthLoading: false,
              hydrated: true,
            });
          } else {
            console.log("AuthStore: Invalid token, removing");
            await AsyncStorage.removeItem("authToken");
            set({
              user: null,
              token: null,
              loading: false,
              isInitialized: true,
              isAuthLoading: false,
              hydrated: true,
            });
          }
        } catch (networkError) {
          console.log(
            "AuthStore: Network error during auth check:",
            networkError
          );

          // If it's a timeout or network error, remove the token and continue
          if (
            networkError instanceof Error &&
            (networkError.name === "AbortError" ||
              networkError.message.includes("Network"))
          ) {
            console.log(
              "AuthStore: Removing token due to network/timeout error"
            );
            await AsyncStorage.removeItem("authToken");
          }

          set({
            user: null,
            token: null,
            loading: false,
            isInitialized: true,
            isAuthLoading: false,
            hydrated: true,
          });
        }
      } else {
        console.log("AuthStore: No token found");
        set({
          user: null,
          token: null,
          loading: false,
          isInitialized: true,
          isAuthLoading: false,
          hydrated: true,
        });
      }
    } catch (error) {
      console.error("AuthStore: Initialize error:", error);
      await AsyncStorage.removeItem("authToken");
      set({
        user: null,
        token: null,
        loading: false,
        isInitialized: true,
        isAuthLoading: false,
        hydrated: true,
      });
    } finally {
      isInitializing = false;
    }
  },

  login: async (email: string, password: string) => {
    try {
      set({ loading: true });
      console.log("AuthStore: Starting login...");

      // Add timeout to prevent hanging
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(
        "http://10.184.223.128:3000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeoutId);
      console.log(
        "AuthStore: Login response received, status:",
        response.status
      );

      const data = await response.json();
      console.log("AuthStore: Login response data:", data);

      if (data.success) {
        await AsyncStorage.setItem("authToken", data.data.token);
        set({
          user: data.data.user,
          token: data.data.token,
          loading: false,
          isInitialized: true,
          isAuthLoading: false,
          hydrated: true,
        });
        return { success: true };
      } else {
        set({ loading: false });
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error("AuthStore: Login error:", error);
      set({ loading: false });

      if (error instanceof Error && error.name === "AbortError") {
        return {
          success: false,
          error: "Request timed out. Please check your connection.",
        };
      }

      return {
        success: false,
        error: "Network error. Please check your connection.",
      };
    }
  },

  register: async (name: string, email: string, password: string) => {
    try {
      set({ loading: true });
      console.log("AuthStore: Starting registration...");

      // Import API service dynamically to avoid circular imports
      const api = require("../services/api").default;
      const response = await api.register({ name, email, password });

      console.log("AuthStore: Registration response:", response);

      if (response.success) {
        await AsyncStorage.setItem("authToken", response.data.token);
        set({
          user: response.data.user,
          token: response.data.token,
          loading: false,
          isInitialized: true,
          isAuthLoading: false,
          hydrated: true,
        });
        return { success: true };
      } else {
        set({ loading: false });
        return { success: false, error: response.error };
      }
    } catch (error) {
      console.error("AuthStore: Register error:", error);
      set({ loading: false });

      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Network error. Please check your connection.",
      };
    }
  },

  logout: async () => {
    try {
      await AsyncStorage.removeItem("authToken");
      set({
        user: null,
        token: null,
        loading: false,
        isAuthLoading: false,
        hydrated: true,
      });
    } catch (error) {
      console.error("AuthStore: Logout error:", error);
      set({
        user: null,
        token: null,
        loading: false,
        isAuthLoading: false,
        hydrated: true,
      });
    }
  },

  setUser: (user: User | null) => {
    set({ user });
  },

  updateUser: (userData: Partial<User>) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...userData } : null,
    }));
  },

  setLoading: (loading: boolean) => {
    set({ loading });
  },

  setToken: (token: string | null) => {
    set({ token });
  },
}));
