import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuthStore } from "../../stores/authStore";
import { useThemeStore } from "../../stores/themeStore";

interface ValidationErrors {
  email?: string;
  password?: string;
}

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isFocused, setIsFocused] = useState({
    email: false,
    password: false,
  });
  const { login } = useAuthStore();
  const { colors } = useThemeStore();

  // Validation functions
  const validateEmail = (email: string): string | undefined => {
    if (!email) return "Email is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return "Please enter a valid email address";
    return undefined;
  };

  const validatePassword = (password: string): string | undefined => {
    if (!password) return "Password is required";
    if (password.length < 6) return "Password must be at least 6 characters";
    return undefined;
  };

  const validateForm = (): boolean => {
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    setErrors({
      email: emailError,
      password: passwordError,
    });

    return !emailError && !passwordError;
  };

  const handleInputFocus = (field: keyof typeof isFocused) => {
    setIsFocused({ ...isFocused, [field]: true });
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  const handleInputBlur = (field: keyof typeof isFocused) => {
    setIsFocused({ ...isFocused, [field]: false });
    // Validate on blur
    if (field === "email") {
      const error = validateEmail(email);
      setErrors({ ...errors, email: error });
    } else if (field === "password") {
      const error = validatePassword(password);
      setErrors({ ...errors, password: error });
    }
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      console.log("LoginScreen: Attempting login...");

      // Test server connectivity first
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const serverUrl = "http://10.184.223.128:3000/health";
        console.log(`LoginScreen: Testing server at ${serverUrl}`);

        const testResponse = await fetch(serverUrl, {
          method: "GET",
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        console.log(
          "LoginScreen: Server health check status:",
          testResponse.status,
          "at",
          serverUrl
        );
      } catch (testError) {
        console.error("LoginScreen: Server not reachable:", testError);
        Alert.alert(
          "Connection Error",
          "Cannot connect to server. Please check if the server is running on http://10.184.223.128:3000"
        );
        setLoading(false);
        return;
      }

      const result = await login(email, password);
      console.log("LoginScreen: Login result:", result);

      if (result.success) {
        console.log("LoginScreen: Login successful, navigating to main app");
        // Use router.push instead of replace and add a small delay
        setTimeout(() => {
          router.push("/(tabs)");
        }, 100);
      } else {
        console.log("LoginScreen: Login failed:", result.error);
        Alert.alert(
          "Login Failed",
          result.error || "Please check your credentials"
        );
      }
    } catch (error) {
      console.error("LoginScreen: Login error:", error);
      Alert.alert("Login Failed", "Please check your credentials");
    } finally {
      console.log("LoginScreen: Setting loading to false");
      setLoading(false);
    }
  };

  const handleRegister = () => {
    router.push("/auth/register");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <ScrollView
        className="flex-1"
        style={{ backgroundColor: colors.background }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 justify-center px-6 py-12">
          {/* Header */}
          <View className="items-center mb-12">
            <View
              className="w-32 h-32 rounded-3xl items-center justify-center mb-8 shadow-2xl"
              style={{
                backgroundColor: colors.surface,
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.2,
                shadowRadius: 16,
                elevation: 16,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Image
                source={require("../../assets/images/logo.png")}
                className="w-24 h-24"
                resizeMode="contain"
              />
            </View>
            <Text
              className="text-4xl font-bold mb-3"
              style={{ color: colors.text }}
            >
              Welcome Back
            </Text>
            <Text
              className="text-center text-lg"
              style={{ color: colors.textSecondary }}
            >
              Sign in to your GardenGenius account
            </Text>
          </View>

          {/* Login Form Card */}
          <View
            className="rounded-3xl shadow-lg border p-6 mb-8"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            {/* Email Input */}
            <View className="mb-6">
              <Text
                className="text-base font-semibold mb-3"
                style={{ color: colors.text }}
              >
                Email Address
              </Text>
              <View
                className="rounded-2xl border overflow-hidden"
                style={{
                  backgroundColor: isFocused.email
                    ? colors.primaryLight
                    : errors.email
                    ? colors.error + "10"
                    : colors.surfaceSecondary,
                  borderColor: isFocused.email
                    ? colors.primary
                    : errors.email
                    ? colors.error
                    : colors.border,
                  borderWidth: isFocused.email || errors.email ? 2 : 1,
                }}
              >
                <View className="flex-row items-center px-4 py-3.5">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{
                      backgroundColor: isFocused.email
                        ? colors.primary + "20"
                        : colors.surfaceSecondary,
                    }}
                  >
                    <Ionicons
                      name="mail"
                      size={20}
                      color={
                        isFocused.email ? colors.primary : colors.textSecondary
                      }
                    />
                  </View>
                  <TextInput
                    className="flex-1 text-base font-medium"
                    style={{ color: colors.text }}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Enter your email"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => handleInputFocus("email")}
                    onBlur={() => handleInputBlur("email")}
                  />
                </View>
              </View>
              {errors.email && (
                <View className="flex-row items-center mt-2 ml-1">
                  <Ionicons
                    name="alert-circle"
                    size={16}
                    color={colors.error}
                  />
                  <Text
                    className="text-sm ml-1"
                    style={{ color: colors.error }}
                  >
                    {errors.email}
                  </Text>
                </View>
              )}
            </View>

            {/* Password Input */}
            <View className="mb-8">
              <Text
                className="text-base font-semibold mb-3"
                style={{ color: colors.text }}
              >
                Password
              </Text>
              <View
                className="rounded-2xl border overflow-hidden"
                style={{
                  backgroundColor: isFocused.password
                    ? colors.primaryLight
                    : errors.password
                    ? colors.error + "10"
                    : colors.surfaceSecondary,
                  borderColor: isFocused.password
                    ? colors.primary
                    : errors.password
                    ? colors.error
                    : colors.border,
                  borderWidth: isFocused.password || errors.password ? 2 : 1,
                }}
              >
                <View className="flex-row items-center px-4 py-3.5">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{
                      backgroundColor: isFocused.password
                        ? colors.primary + "20"
                        : colors.surfaceSecondary,
                    }}
                  >
                    <Ionicons
                      name="lock-closed"
                      size={20}
                      color={
                        isFocused.password
                          ? colors.primary
                          : colors.textSecondary
                      }
                    />
                  </View>
                  <TextInput
                    className="flex-1 text-base font-medium"
                    style={{ color: colors.text }}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Enter your password"
                    placeholderTextColor={colors.textSecondary}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    onFocus={() => handleInputFocus("password")}
                    onBlur={() => handleInputBlur("password")}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    className="p-2 rounded-full"
                    style={{ backgroundColor: colors.surfaceSecondary }}
                  >
                    <Ionicons
                      name={showPassword ? "eye-off" : "eye"}
                      size={20}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
              </View>
              {errors.password && (
                <View className="flex-row items-center mt-2 ml-1">
                  <Ionicons
                    name="alert-circle"
                    size={16}
                    color={colors.error}
                  />
                  <Text
                    className="text-sm ml-1"
                    style={{ color: colors.error }}
                  >
                    {errors.password}
                  </Text>
                </View>
              )}
            </View>

            {/* Sign In Button */}
            <TouchableOpacity
              className="py-4 rounded-2xl mb-2"
              style={{
                backgroundColor: loading ? colors.textMuted : colors.primary,
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 8,
                elevation: 8,
              }}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <View className="flex-row items-center justify-center">
                  <ActivityIndicator color="white" />
                  <Text className="text-white text-center font-bold text-base ml-2">
                    Signing In...
                  </Text>
                </View>
              ) : (
                <View className="flex-row items-center justify-center">
                  <Ionicons name="log-in" size={20} color="white" />
                  <Text className="text-white text-center font-bold text-base ml-2">
                    Sign In
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Register Link */}
          <View className="items-center">
            <View className="flex-row items-center bg-white/10 px-6 py-4 rounded-2xl">
              <Text
                className="text-base"
                style={{ color: colors.textSecondary }}
              >
                Don&apos;t have an account?{" "}
              </Text>
              <TouchableOpacity
                onPress={handleRegister}
                className="ml-1"
                activeOpacity={0.7}
              >
                <Text
                  className="font-bold text-base"
                  style={{ color: colors.primary }}
                >
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
