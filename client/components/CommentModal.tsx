import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useThemeStore } from "../stores/themeStore";
import api from "../services/api";

interface Comment {
  _id: string;
  user: {
    _id: string;
    name: string;
    avatar?: string;
  };
  content: string;
  date: string;
}

interface CommentModalProps {
  visible: boolean;
  onClose: () => void;
  postId: string;
  postTitle: string;
  onCommentAdded?: () => void;
}

export const CommentModal: React.FC<CommentModalProps> = ({
  visible,
  onClose,
  postId,
  postTitle,
  onCommentAdded,
}) => {
  const { colors } = useThemeStore();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible && postId) {
      loadComments();
    }
  }, [visible, postId]);

  const loadComments = async () => {
    try {
      setLoading(true);
      const response = await api.getPost(postId);
      if (response.success) {
        setComments(response.data.comments || []);
      }
    } catch (error) {
      console.error("Error loading comments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) {
      return;
    }

    try {
      setSubmitting(true);
      const response = await api.addComment(postId, newComment.trim());
      if (response.success) {
        setNewComment("");
        await loadComments(); // Reload comments to get the new one
        onCommentAdded?.();
      }
    } catch (error) {
      console.error("Error adding comment:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const renderComment = ({ item: comment }: { item: Comment }) => (
    <View className="flex-row mb-4">
      <View className="w-8 h-8 rounded-full items-center justify-center mr-3">
        {comment.user.avatar ? (
          <Image
            source={{ uri: comment.user.avatar }}
            className="w-8 h-8 rounded-full"
          />
        ) : (
          <View
            className="w-8 h-8 rounded-full items-center justify-center"
            style={{ backgroundColor: colors.primaryLight }}
          >
            <Text
              className="text-sm font-bold"
              style={{ color: colors.primary }}
            >
              {comment.user.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </View>
      <View className="flex-1">
        <View className="flex-row items-center mb-1">
          <Text className="font-semibold mr-2" style={{ color: colors.text }}>
            {comment.user.name}
          </Text>
          <Text className="text-xs" style={{ color: colors.textSecondary }}>
            {formatDate(comment.date)}
          </Text>
        </View>
        <Text className="text-sm" style={{ color: colors.textSecondary }}>
          {comment.content}
        </Text>
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1" style={{ backgroundColor: colors.background }}>
        {/* Header */}
        <View
          className="flex-row items-center justify-between p-4 border-b"
          style={{ borderBottomColor: colors.border }}
        >
          <TouchableOpacity
            onPress={onClose}
            className="p-2 rounded-full"
            style={{ backgroundColor: colors.surfaceSecondary }}
          >
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text className="text-xl font-bold" style={{ color: colors.text }}>
            Comments
          </Text>
          <View className="w-10" />
        </View>

        {/* Comments List */}
        <View className="flex-1">
          {loading ? (
            <View className="flex-1 justify-center items-center">
              <ActivityIndicator size="large" color={colors.primary} />
              <Text
                className="mt-2 text-sm"
                style={{ color: colors.textSecondary }}
              >
                Loading comments...
              </Text>
            </View>
          ) : comments.length === 0 ? (
            <View className="flex-1 justify-center items-center p-6">
              <Ionicons
                name="chatbubbles-outline"
                size={64}
                color={colors.textMuted}
              />
              <Text
                className="text-lg font-semibold mt-4 mb-2"
                style={{ color: colors.text }}
              >
                No comments yet
              </Text>
              <Text
                className="text-sm text-center"
                style={{ color: colors.textSecondary }}
              >
                Be the first to comment on this post!
              </Text>
            </View>
          ) : (
            <FlatList
              data={comments}
              renderItem={renderComment}
              keyExtractor={(item) => item._id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ padding: 16 }}
            />
          )}
        </View>

        {/* Add Comment Input */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View
            className="p-4 border-t"
            style={{ borderTopColor: colors.border }}
          >
            <View className="flex-row items-center space-x-3">
              <TextInput
                value={newComment}
                onChangeText={setNewComment}
                placeholder="Add a comment..."
                placeholderTextColor={colors.textMuted}
                multiline
                maxLength={500}
                className="flex-1 px-4 py-3 rounded-xl text-base"
                style={{
                  backgroundColor: colors.surfaceSecondary,
                  color: colors.text,
                  borderColor: colors.border,
                  borderWidth: 1,
                  minHeight: 44,
                  maxHeight: 100,
                }}
              />
              <TouchableOpacity
                onPress={handleAddComment}
                disabled={!newComment.trim() || submitting}
                className={`p-3 rounded-full ${
                  !newComment.trim() || submitting ? "opacity-50" : ""
                }`}
                style={{
                  backgroundColor: colors.primary,
                }}
              >
                {submitting ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Ionicons name="send" size={20} color="white" />
                )}
              </TouchableOpacity>
            </View>
            {newComment.length > 0 && (
              <Text
                className="text-xs mt-1 text-right"
                style={{ color: colors.textSecondary }}
              >
                {newComment.length}/500
              </Text>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}; 