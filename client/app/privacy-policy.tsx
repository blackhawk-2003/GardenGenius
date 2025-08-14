import React from "react";
import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../stores/themeStore";
import { router } from "expo-router";

export default function PrivacyPolicyScreen() {
  const { colors } = useThemeStore();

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
              <TouchableOpacity onPress={() => router.back()} className="mr-3">
                <Ionicons name="arrow-back" size={24} color={colors.text} />
              </TouchableOpacity>
              <View
                className="w-8 h-8 rounded-full items-center justify-center mr-3"
                style={{ backgroundColor: colors.primaryLight }}
              >
                <Image
                  source={require("../assets/images/logo.png")}
                  className="w-5 h-5"
                  resizeMode="contain"
                />
              </View>
              <View className="flex-1">
                <Text
                  className="text-base font-semibold"
                  style={{ color: colors.text }}
                >
                  Privacy Policy
                </Text>
                <Text
                  className="text-xs mt-0.5"
                  style={{ color: colors.textSecondary }}
                >
                  How we protect your data
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View className="px-6 py-8">
          {/* Document Header */}
          <View className="items-center mb-8">
            <Text
              className="text-3xl font-bold mb-2 text-center"
              style={{ color: colors.text }}
            >
              Privacy Policy
            </Text>
            <Text
              className="text-base text-center"
              style={{ color: colors.textSecondary }}
            >
              GardenGenius
            </Text>
            <Text
              className="text-sm mt-2"
              style={{ color: colors.textSecondary }}
            >
              Last updated:{" "}
              {new Date().toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </Text>
          </View>

          {/* Introduction */}
          <View className="mb-8">
            <Text
              className="text-base leading-7 mb-4"
              style={{ color: colors.textSecondary }}
            >
              Welcome to GardenGenius. We respect your privacy and are committed
              to protecting your personal data. This privacy policy explains how
              we collect, use, and safeguard your information when you use our
              mobile application and services.
            </Text>
          </View>

          {/* Information We Collect */}
          <View className="mb-8">
            <Text
              className="text-xl font-bold mb-4"
              style={{ color: colors.text }}
            >
              1. Information We Collect
            </Text>
            <Text
              className="text-base leading-7 mb-3"
              style={{ color: colors.textSecondary }}
            >
              We collect information you provide directly to us, such as when
              you create an account, add plants to your garden, or contact us
              for support.
            </Text>
            <Text
              className="text-base leading-7 mb-3"
              style={{ color: colors.textSecondary }}
            >
              This may include:
            </Text>
            <View className="ml-6 space-y-2">
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Personal identification information (name, email address)
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Plant information and care schedules
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Photos you upload for plant identification
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Usage data and app interactions
              </Text>
            </View>
          </View>

          {/* How We Use Information */}
          <View className="mb-8">
            <Text
              className="text-xl font-bold mb-4"
              style={{ color: colors.text }}
            >
              2. How We Use Your Information
            </Text>
            <Text
              className="text-base leading-7 mb-3"
              style={{ color: colors.textSecondary }}
            >
              We use the information we collect to:
            </Text>
            <View className="ml-6 space-y-2">
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Provide and maintain our gardening services
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Send you care reminders and notifications
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Improve our plant identification features
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Provide customer support and respond to inquiries
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Analyze usage patterns to enhance user experience
              </Text>
            </View>
          </View>

          {/* Information Sharing */}
          <View className="mb-8">
            <Text
              className="text-xl font-bold mb-4"
              style={{ color: colors.text }}
            >
              3. Information Sharing
            </Text>
            <Text
              className="text-base leading-7"
              style={{ color: colors.textSecondary }}
            >
              We do not sell, trade, or otherwise transfer your personal
              information to third parties without your explicit consent, except
              as described in this policy. We may share your information only in
              the following circumstances:
            </Text>
            <View className="ml-6 mt-3 space-y-2">
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • With your explicit consent
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • To comply with legal obligations
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • To protect our rights and safety
              </Text>
            </View>
          </View>

          {/* Data Security */}
          <View className="mb-8">
            <Text
              className="text-xl font-bold mb-4"
              style={{ color: colors.text }}
            >
              4. Data Security
            </Text>
            <Text
              className="text-base leading-7"
              style={{ color: colors.textSecondary }}
            >
              We implement appropriate technical and organizational security
              measures to protect your personal information against unauthorized
              access, alteration, disclosure, or destruction. These measures
              include encryption, secure servers, and regular security
              assessments.
            </Text>
          </View>

          {/* Your Rights */}
          <View className="mb-8">
            <Text
              className="text-xl font-bold mb-4"
              style={{ color: colors.text }}
            >
              5. Your Rights
            </Text>
            <Text
              className="text-base leading-7 mb-3"
              style={{ color: colors.textSecondary }}
            >
              You have the following rights regarding your personal data:
            </Text>
            <View className="ml-6 space-y-2">
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Access your personal information
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Update or correct your information
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Delete your account and associated data
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Opt out of communications and notifications
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                • Request data portability
              </Text>
            </View>
          </View>

          {/* Data Retention */}
          <View className="mb-8">
            <Text
              className="text-xl font-bold mb-4"
              style={{ color: colors.text }}
            >
              6. Data Retention
            </Text>
            <Text
              className="text-base leading-7"
              style={{ color: colors.textSecondary }}
            >
              We retain your personal information only for as long as necessary
              to fulfill the purposes outlined in this privacy policy, unless a
              longer retention period is required or permitted by law. When you
              delete your account, we will delete or anonymize your personal
              data within 30 days.
            </Text>
          </View>

          {/* Contact Information */}
          <View className="mb-8">
            <Text
              className="text-xl font-bold mb-4"
              style={{ color: colors.text }}
            >
              7. Contact Us
            </Text>
            <Text
              className="text-base leading-7 mb-3"
              style={{ color: colors.textSecondary }}
            >
              If you have any questions about this Privacy Policy or our data
              practices, please contact us:
            </Text>
            <View className="ml-6 space-y-2">
              <Text
                className="text-base leading-7"
                style={{ color: colors.primary }}
              >
                Email: support@gardengenius.com
              </Text>
              <Text
                className="text-base leading-7"
                style={{ color: colors.textSecondary }}
              >
                Response time: Within 48 hours
              </Text>
            </View>
          </View>

          {/* Changes to Policy */}
          <View className="mb-8">
            <Text
              className="text-xl font-bold mb-4"
              style={{ color: colors.text }}
            >
              8. Changes to This Policy
            </Text>
            <Text
              className="text-base leading-7"
              style={{ color: colors.textSecondary }}
            >
              We may update this privacy policy from time to time. We will
              notify you of any changes by posting the new privacy policy on
              this page and updating the &quot;Last updated&quot; date. We
              encourage you to review this privacy policy periodically.
            </Text>
          </View>

          {/* Footer */}
          <View
            className="mt-12 pt-8 border-t items-center"
            style={{ borderTopColor: colors.border }}
          >
            <Text
              className="text-sm text-center mb-2"
              style={{ color: colors.textSecondary }}
            >
              GardenGenius v1.0.0
            </Text>
            <Text
              className="text-xs text-center"
              style={{ color: colors.textSecondary }}
            >
              © 2024 GardenGenius. All rights reserved.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
