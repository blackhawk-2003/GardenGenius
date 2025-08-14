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
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function RegisterScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isFocused, setIsFocused] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const { register } = useAuthStore();
  const { colors } = useThemeStore();

  // Validation functions
  const validateName = (name: string): string | undefined => {
    if (!name) return "Name is required";
    if (name.length < 2) return "Name must be at least 2 characters";
    if (name.length > 50) return "Name must be less than 50 characters";
    return undefined;
  };

  const validateEmail = (email: string): string | undefined => {
    if (!email) return "Email is required";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return "Please enter a valid email address";
    return undefined;
  };

  const validatePassword = (password: string): string | undefined => {
    if (!password) return "Password is required";
    if (password.length < 6) return "Password must be at least 6 characters";
    if (!/(?=.*[a-z])/.test(password))
      return "Password must contain at least one lowercase letter";
    if (!/(?=.*[A-Z])/.test(password))
      return "Password must contain at least one uppercase letter";
    if (!/(?=.*\d)/.test(password))
      return "Password must contain at least one number";
    return undefined;
  };

  const validateConfirmPassword = (
    confirmPassword: string
  ): string | undefined => {
    if (!confirmPassword) return "Please confirm your password";
    if (confirmPassword !== password) return "Passwords do not match";
    return undefined;
  };

  const validateForm = (): boolean => {
    const nameError = validateName(name);
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const confirmPasswordError = validateConfirmPassword(confirmPassword);

    setErrors({
      name: nameError,
      email: emailError,
      password: passwordError,
      confirmPassword: confirmPasswordError,
    });

    return !nameError && !emailError && !passwordError && !confirmPasswordError;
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
    if (field === "name") {
      const error = validateName(name);
      setErrors({ ...errors, name: error });
    } else if (field === "email") {
      const error = validateEmail(email);
      setErrors({ ...errors, email: error });
    } else if (field === "password") {
      const error = validatePassword(password);
      setErrors({ ...errors, password: error });
    } else if (field === "confirmPassword") {
      const error = validateConfirmPassword(confirmPassword);
      setErrors({ ...errors, confirmPassword: error });
    }
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      console.log("RegisterScreen: Attempting registration...");

      // Test server connectivity first
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const serverUrl = "http://10.202.212.128:3000/health";
        console.log(`RegisterScreen: Testing server at ${serverUrl}`);

        const testResponse = await fetch(serverUrl, {
          method: "GET",
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        console.log(
          "RegisterScreen: Server health check status:",
          testResponse.status,
          "at",
          serverUrl
        );
      } catch (testError) {
        console.error("RegisterScreen: Server not reachable:", testError);
        Alert.alert(
          "Connection Error",
          "Cannot connect to server. Please check if the server is running on http://10.202.212.128:3000"
        );
        setLoading(false);
        return;
      }

      const result = await register(name, email, password);
      console.log("RegisterScreen: Registration result:", result);

      if (result.success) {
        console.log(
          "RegisterScreen: Registration successful, navigating to main app"
        );
        router.replace("/(tabs)");
      } else {
        console.log("RegisterScreen: Registration failed:", result.error);
        Alert.alert(
          "Registration Failed",
          result.error || "Please check your information and try again"
        );
      }
    } catch (error) {
      console.error("RegisterScreen: Registration error:", error);
      Alert.alert(
        "Registration Failed",
        "Please check your information and try again"
      );
    } finally {
      console.log("RegisterScreen: Setting loading to false");
      setLoading(false);
    }
  };

  const handleLogin = () => {
    router.push("/auth/login");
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
              Join GardenGenius
            </Text>
            <Text
              className="text-center text-lg"
              style={{ color: colors.textSecondary }}
            >
              Create your account and start your gardening journey
            </Text>
          </View>

          {/* Register Form */}
          <View className="space-y-6">
            {/* Name Input */}
            <View>
              <Text
                className="text-sm font-semibold mb-3"
                style={{ color: colors.text }}
              >
                Full Name
              </Text>
              <View
                className="p-4 rounded-xl border-2 shadow-sm"
                style={{
                  backgroundColor: isFocused.name
                    ? colors.primaryLight
                    : errors.name
                    ? colors.error + "20"
                    : colors.input,
                  borderColor: isFocused.name
                    ? colors.primary
                    : errors.name
                    ? colors.error
                    : colors.inputBorder,
                }}
              >
                <View className="flex-row items-center">
                  <Ionicons
                    name="person-outline"
                    size={20}
                    color={
                      isFocused.name ? colors.primary : colors.textSecondary
                    }
                    style={{ marginRight: 12 }}
                  />
                  <TextInput
                    className="flex-1 text-lg"
                    style={{ color: colors.text }}
                    value={name}
                    onChangeText={setName}
                    placeholder="Enter your full name"
                    placeholderTextColor={colors.placeholder}
                    autoCapitalize="words"
                    autoCorrect={false}
                    onFocus={() => handleInputFocus("name")}
                    onBlur={() => handleInputBlur("name")}
                  />
                </View>
              </View>
              {errors.name && (
                <Text
                  className="text-sm mt-2 ml-1"
                  style={{ color: colors.error }}
                >
                  {errors.name}
                </Text>
              )}
            </View>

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
                    placeholder="Create a strong password"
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

            {/* Confirm Password Input */}
            <View>
              <Text
                className="text-sm font-semibold mb-3"
                style={{ color: colors.text }}
              >
                Confirm Password
              </Text>
              <View
                className="p-4 rounded-xl border-2 shadow-sm"
                style={{
                  backgroundColor: isFocused.confirmPassword
                    ? colors.primaryLight
                    : errors.confirmPassword
                    ? colors.error + "20"
                    : colors.input,
                  borderColor: isFocused.confirmPassword
                    ? colors.primary
                    : errors.confirmPassword
                    ? colors.error
                    : colors.inputBorder,
                }}
              >
                <View className="flex-row items-center">
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color={
                      isFocused.confirmPassword
                        ? colors.primary
                        : colors.textSecondary
                    }
                    style={{ marginRight: 12 }}
                  />
                  <TextInput
                    className="flex-1 text-lg"
                    style={{ color: colors.text }}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm your password"
                    placeholderTextColor={colors.placeholder}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    onFocus={() => handleInputFocus("confirmPassword")}
                    onBlur={() => handleInputBlur("confirmPassword")}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="p-1"
                  >
                    <Ionicons
                      name={showConfirmPassword ? "eye-off" : "eye"}
                      size={20}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                </View>
              </View>
              {errors.confirmPassword && (
                <Text
                  className="text-sm mt-2 ml-1"
                  style={{ color: colors.error }}
                >
                  {errors.confirmPassword}
                </Text>
              )}
            </View>

            {/* Sign Up Button */}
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
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <View className="flex-row items-center justify-center">
                  <ActivityIndicator color="white" size="large" />
                  <Text className="text-white text-center font-bold text-xl ml-3">
                    Creating Account...
                  </Text>
                </View>
              ) : (
                <View className="flex-row items-center justify-center">
                  <Ionicons name="person-add-outline" size={24} color="white" />
                  <Text className="text-white text-center font-bold text-xl ml-3">
                    Create Account
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Login Link */}
          <View className="mt-10 items-center">
            <View className="flex-row items-center">
              <Text className="text-lg" style={{ color: colors.textSecondary }}>
                Already have an account?{" "}
              </Text>
              <TouchableOpacity onPress={handleLogin}>
                <Text
                  className="font-bold text-lg underline"
                  style={{ color: colors.primary }}
                >
                  Sign In
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
