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

        const serverUrl = "http://10.202.212.128:3000/health";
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
          "Cannot connect to server. Please check if the server is running on http://10.202.212.128:3000"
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
        style={{ backgroundColor: colors.surface }}
      >
        <View className="flex-1 justify-center px-6 py-12">
          {/* Header */}
          <View className="items-center mb-10">
            <View
              className="w-28 h-28 rounded-full items-center justify-center mb-6 shadow-xl border-4"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.primaryLight,
              }}
            >
              <Image
                source={require("../../assets/images/logo.png")}
                className="w-20 h-20"
                resizeMode="contain"
              />
            </View>
            <Text
              className="text-4xl font-bold mb-2"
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

          {/* Login Form */}
          <View className="space-y-6">
            {/* Email Input */}
            <View>
              <Text
                className="text-sm font-semibold mb-3"
                style={{ color: colors.text }}
              >
                Email Address
              </Text>
              <View
                className="p-4 rounded-xl border-2 shadow-sm"
                style={{
                  backgroundColor: isFocused.email
                    ? colors.primaryLight
                    : errors.email
                    ? colors.error + "20"
                    : colors.input,
                  borderColor: isFocused.email
                    ? colors.primary
                    : errors.email
                    ? colors.error
                    : colors.inputBorder,
                }}
              >
                <View className="flex-row items-center">
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color={
                      isFocused.email ? colors.primary : colors.textSecondary
                    }
                    style={{ marginRight: 12 }}
                  />
                  <TextInput
                    className="flex-1 text-lg"
                    style={{ color: colors.text }}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Enter your email"
                    placeholderTextColor={colors.placeholder}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    onFocus={() => handleInputFocus("email")}
                    onBlur={() => handleInputBlur("email")}
                  />
                </View>
              </View>
              {errors.email && (
                <Text
                  className="text-sm mt-2 ml-1"
                  style={{ color: colors.error }}
                >
                  {errors.email}
                </Text>
              )}
            </View>

            {/* Password Input */}
            <View>
              <Text
                className="text-sm font-semibold mb-3"
                style={{ color: colors.text }}
              >
                Password
              </Text>
              <View
                className="p-4 rounded-xl border-2 shadow-sm"
                style={{
                  backgroundColor: isFocused.password
                    ? colors.primaryLight
                    : errors.password
                    ? colors.error + "20"
                    : colors.input,
                  borderColor: isFocused.password
                    ? colors.primary
                    : errors.password
                    ? colors.error
                    : colors.inputBorder,
                }}
              >
                <View className="flex-row items-center">
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={
                      isFocused.password ? colors.primary : colors.textSecondary
                    }
                    style={{ marginRight: 12 }}
                  />
                  <TextInput
                    className="flex-1 text-lg"
                    style={{ color: colors.text }}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Enter your password"
                    placeholderTextColor={colors.placeholder}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    onFocus={() => handleInputFocus("password")}
                    onBlur={() => handleInputBlur("password")}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    className="p-1"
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
                <Text
                  className="text-sm mt-2 ml-1"
                  style={{ color: colors.error }}
                >
                  {errors.password}
                </Text>
              )}
            </View>

            {/* Sign In Button */}
            <TouchableOpacity
              className="p-5 rounded-2xl shadow-2xl"
              style={{
                backgroundColor: loading ? colors.textMuted : colors.primary,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
                elevation: 12,
              }}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <View className="flex-row items-center justify-center">
                  <ActivityIndicator color="white" size="large" />
                  <Text className="text-white text-center font-bold text-xl ml-3">
                    Signing In...
                  </Text>
                </View>
              ) : (
                <View className="flex-row items-center justify-center">
                  <Ionicons name="log-in-outline" size={24} color="white" />
                  <Text className="text-white text-center font-bold text-xl ml-3">
                    Sign In
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Register Link */}
          <View className="mt-10 items-center">
            <View className="flex-row items-center">
              <Text className="text-lg" style={{ color: colors.textSecondary }}>
                Don&apos;t have an account?{" "}
              </Text>
              <TouchableOpacity onPress={handleRegister}>
                <Text
                  className="font-bold text-lg underline"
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
