import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Image,
  ActivityIndicator,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useAuthStore } from "../../stores/authStore";
import { useThemeStore } from "../../stores/themeStore";
import api from "../../services/api";
import { LoadingSpinner } from "../../components/LoadingSpinner";
import { CommentModal } from "../../components/CommentModal";

interface Post {
  _id: string;
  content: string;
  imageUrl?: string;
  tags: string[];
  author: {
    _id: string;
    name: string;
    avatar?: string;
  };
  likes: { user: string; date: string }[];
  comments: {
    _id: string;
    user: {
      _id: string;
      name: string;
      avatar?: string;
    };
    content: string;
    date: string;
  }[];
  plantReference?: {
    _id: string;
    name: string;
    species: string;
    imageUrl?: string;
  };
  createdAt: string;
  likeCount: number;
  commentCount: number;
}

export default function CommunityScreen() {
  const { user } = useAuthStore();
  const { colors } = useThemeStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Posts state
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsPage, setPostsPage] = useState(1);
  const [hasMorePosts, setHasMorePosts] = useState(true);

  // Create post modal
  const [createPostModalVisible, setCreatePostModalVisible] = useState(false);
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostTags, setNewPostTags] = useState("");
  const [creatingPost, setCreatingPost] = useState(false);

  // Comment modal
  const [commentModalVisible, setCommentModalVisible] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string>("");
  const [selectedPostTitle, setSelectedPostTitle] = useState<string>("");

  const loadPosts = useCallback(
    async (reset = false) => {
      try {
        const page = reset ? 1 : postsPage;
        const response = await api.getCommunityPosts(page, 10);
        if (response.success) {
          if (reset) {
            setPosts(response.data);
            setPostsPage(1);
          } else {
            setPosts((prevPosts) => [...prevPosts, ...response.data]);
            setPostsPage(page + 1);
          }
          setHasMorePosts(response.data.length === 10);
        } else {
          console.error("Failed to load posts:", response.error);
          Alert.alert("Error", "Failed to load posts. Please try again.");
        }
      } catch (error) {
        console.error("Error loading posts:", error);
        Alert.alert("Error", "Failed to load posts. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [postsPage]
  );

  useEffect(() => {
    console.log("Community: useEffect triggered", { user, loading });
    if (user) {
      console.log("Community: Loading posts for user");
      setLoading(true);
      loadPosts(true);
    } else {
      console.log("Community: No user, setting loading to false");
      setLoading(false);
    }
  }, [user, loadPosts]);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await loadPosts(true);
    } catch (error) {
      console.error("Error refreshing posts:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) {
      Alert.alert("Error", "Post content is required");
      return;
    }

    try {
      setCreatingPost(true);
      const tags = newPostTags.trim()
        ? newPostTags.split(",").map((tag) => tag.trim())
        : [];

      const response = await api.createPost(newPostContent.trim(), null, tags);
      if (response.success) {
        Alert.alert("Success", "Post created successfully!");
        setCreatePostModalVisible(false);
        setNewPostContent("");
        setNewPostTags("");
        await loadPosts(true);
      } else {
        Alert.alert("Error", "Failed to create post. Please try again.");
      }
    } catch (error) {
      console.error("Error creating post:", error);
      Alert.alert("Error", "Failed to create post. Please try again.");
    } finally {
      setCreatingPost(false);
    }
  };

  const handleLikePost = async (postId: string) => {
    try {
      const response = await api.likePost(postId);
      if (response.success) {
        setPosts(
          posts.map((post) => {
            if (post._id === postId) {
              return {
                ...post,
                likes: response.data.likes,
                likeCount: response.data.likeCount,
              };
            }
            return post;
          })
        );
      }
    } catch (error) {
      console.error("Error liking post:", error);
    }
  };

  const handlePostPress = (postId: string) => {
    // Navigate to post details screen (we'll create this later)
    console.log("Navigate to post details:", postId);
  };

  const handleCommentPress = (postId: string, postTitle: string) => {
    setSelectedPostId(postId);
    setSelectedPostTitle(postTitle);
    setCommentModalVisible(true);
  };

  const handleCommentAdded = () => {
    loadPosts(true);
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

  const PostCard = ({ post }: { post: Post }) => {
    const isLiked = post.likes.some((like) => like.user === user?._id);

    return (
      <View
        className="rounded-2xl shadow-sm border overflow-hidden"
        style={{ backgroundColor: colors.surface, borderColor: colors.border }}
      >
        <TouchableOpacity
          className="px-4 py-4"
          onPress={() => handlePostPress(post._id)}
        >
          <View className="flex-row items-center mb-3">
            <View className="w-10 h-10 rounded-full items-center justify-center mr-3">
              {post.author.avatar ? (
                <Image
                  source={{ uri: post.author.avatar }}
                  className="w-10 h-10 rounded-full"
                />
              ) : (
                <View
                  className="w-10 h-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: colors.primaryLight }}
                >
                  <Text
                    className="text-lg font-bold"
                    style={{ color: colors.primary }}
                  >
                    {post.author.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
            <View className="flex-1">
              <Text className="font-semibold" style={{ color: colors.text }}>
                {post.author.name}
              </Text>
              <Text className="text-xs" style={{ color: colors.textSecondary }}>
                {formatDate(post.createdAt)}
              </Text>
            </View>
          </View>

          <Text
            className="text-base mb-3"
            style={{ color: colors.text }}
            numberOfLines={3}
          >
            {post.content}
          </Text>

          {post.imageUrl && (
            <Image
              source={{ uri: post.imageUrl }}
              className="w-full h-48 rounded-xl mb-3"
              resizeMode="cover"
            />
          )}

          {post.plantReference && (
            <View
              className="p-3 rounded-xl mb-3"
              style={{ backgroundColor: colors.primaryLight + "20" }}
            >
              <View className="flex-row items-center">
                {post.plantReference.imageUrl ? (
                  <Image
                    source={{ uri: post.plantReference.imageUrl }}
                    className="w-12 h-12 rounded-lg mr-3"
                    resizeMode="cover"
                  />
                ) : (
                  <View
                    className="w-12 h-12 rounded-lg items-center justify-center mr-3"
                    style={{ backgroundColor: colors.primaryLight }}
                  >
                    <Ionicons name="leaf" size={20} color={colors.primary} />
                  </View>
                )}
                <View className="flex-1">
                  <Text
                    className="font-semibold"
                    style={{ color: colors.text }}
                  >
                    {post.plantReference.name}
                  </Text>
                  <Text
                    className="text-xs"
                    style={{ color: colors.textSecondary }}
                  >
                    {post.plantReference.species}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {post.tags.length > 0 && (
            <View className="flex-row flex-wrap mb-3">
              {post.tags.slice(0, 3).map((tag, index) => (
                <View
                  key={`${post._id}-${tag}`}
                  className="px-2 py-1 rounded-full mr-2 mb-1"
                  style={{ backgroundColor: colors.primaryLight }}
                >
                  <Text className="text-xs" style={{ color: colors.primary }}>
                    #{tag}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Comment Preview */}
          {post.comments.length > 0 && (
            <View
              className="mb-3 p-3 rounded-xl"
              style={{ backgroundColor: colors.surfaceSecondary }}
            >
              <Text
                className="text-xs font-medium mb-2"
                style={{ color: colors.textSecondary }}
              >
                Recent comments:
              </Text>
              {post.comments.slice(0, 2).map((comment, index) => (
                <View key={comment._id} className="mb-2 last:mb-0">
                  <View className="flex-row items-center mb-1">
                    <Text
                      className="text-xs font-semibold mr-2"
                      style={{ color: colors.text }}
                    >
                      {comment.user.name}
                    </Text>
                    <Text
                      className="text-xs"
                      style={{ color: colors.textSecondary }}
                    >
                      {formatDate(comment.date)}
                    </Text>
                  </View>
                  <Text
                    className="text-xs"
                    style={{ color: colors.textSecondary }}
                    numberOfLines={2}
                  >
                    {comment.content}
                  </Text>
                </View>
              ))}
              {post.comments.length > 2 && (
                <Text
                  className="text-xs font-medium"
                  style={{ color: colors.primary }}
                >
                  View all {post.comments.length} comments
                </Text>
              )}
            </View>
          )}

          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center space-x-4">
              <TouchableOpacity
                className="flex-row items-center p-2 rounded-xl"
                style={{ backgroundColor: colors.surfaceSecondary }}
                onPress={() => handleLikePost(post._id)}
              >
                <Ionicons
                  name={isLiked ? "heart" : "heart-outline"}
                  size={16}
                  color={isLiked ? colors.error : colors.primary}
                />
                <Text
                  className="ml-1 text-sm font-medium"
                  style={{ color: isLiked ? colors.error : colors.primary }}
                >
                  {post.likeCount}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-row items-center p-2 rounded-xl"
                style={{ backgroundColor: colors.surfaceSecondary }}
                onPress={() =>
                  handleCommentPress(
                    post._id,
                    post.content.substring(0, 50) + "..."
                  )
                }
              >
                <Ionicons
                  name="chatbubble-outline"
                  size={16}
                  color={colors.primary}
                />
                <Text
                  className="ml-1 text-sm font-medium"
                  style={{ color: colors.primary }}
                >
                  {post.commentCount}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const CreatePostModal = ({
    visible,
    onClose,
    onSubmit,
    content,
    onContentChange,
    tags,
    onTagsChange,
    isLoading,
  }: {
    visible: boolean;
    onClose: () => void;
    onSubmit: () => void;
    content: string;
    onContentChange: (text: string) => void;
    tags: string;
    onTagsChange: (text: string) => void;
    isLoading: boolean;
  }) => (
    <Modal
      visible={visible}
      transparent={false}
      animationType="slide"
      onRequestClose={onClose}
    >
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
                <TouchableOpacity
                  onPress={onClose}
                  className="p-2 rounded-full mr-3"
                  style={{ backgroundColor: colors.surfaceSecondary }}
                >
                  <Ionicons name="close" size={20} color={colors.text} />
                </TouchableOpacity>
                <View className="flex-1">
                  <Text
                    className="text-base font-semibold"
                    style={{ color: colors.text }}
                  >
                    Create Post
                  </Text>
                  <Text
                    className="text-xs mt-0.5"
                    style={{ color: colors.textSecondary }}
                  >
                    Share with the community
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={onSubmit}
                disabled={isLoading}
                className="p-2 rounded-full"
                style={{
                  backgroundColor: isLoading
                    ? colors.textMuted
                    : colors.primary,
                }}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Ionicons name="checkmark" size={20} color="white" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Content */}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <View className="flex-1">
            {/* Post Content Card */}
            <View className="mx-6 mt-4">
              <View
                className="rounded-2xl shadow-sm border overflow-hidden"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }}
              >
                <View className="px-4 py-4">
                  <View className="flex-row items-center mb-3">
                    <Ionicons
                      name="chatbubbles"
                      size={18}
                      color={colors.primary}
                    />
                    <Text
                      className="text-base font-semibold ml-2"
                      style={{ color: colors.text }}
                    >
                      Post Content
                    </Text>
                  </View>
                  <TextInput
                    value={content}
                    onChangeText={onContentChange}
                    placeholder="What's on your mind about gardening?"
                    placeholderTextColor={colors.textMuted}
                    multiline
                    className="text-base mb-4"
                    style={{
                      color: colors.text,
                      minHeight: 120,
                      textAlignVertical: "top",
                    }}
                  />
                </View>
              </View>
            </View>

            {/* Tags Card */}
            <View className="mx-6 mt-4 mb-8">
              <View
                className="rounded-2xl shadow-sm border overflow-hidden"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                }}
              >
                <View className="px-4 py-4">
                  <View className="flex-row items-center mb-3">
                    <Ionicons
                      name="pricetags"
                      size={18}
                      color={colors.primary}
                    />
                    <Text
                      className="text-base font-semibold ml-2"
                      style={{ color: colors.text }}
                    >
                      Tags
                    </Text>
                  </View>
                  <TextInput
                    value={tags}
                    onChangeText={onTagsChange}
                    placeholder="gardening, plants, tips"
                    placeholderTextColor={colors.textMuted}
                    className="px-4 py-3 rounded-xl text-base"
                    style={{
                      backgroundColor: colors.surfaceSecondary,
                      color: colors.text,
                      borderColor: colors.border,
                      borderWidth: 1,
                    }}
                  />
                </View>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );

  if (loading) {
    return <LoadingSpinner message="Loading community..." />;
  }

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
              <View
                className="w-8 h-8 rounded-full items-center justify-center mr-3"
                style={{ backgroundColor: colors.primaryLight }}
              >
                <Image
                  source={require("../../assets/images/logo.png")}
                  className="w-5 h-5"
                  resizeMode="contain"
                />
              </View>
              <View className="flex-1">
                <Text
                  className="text-base font-semibold"
                  style={{ color: colors.text }}
                >
                  Community
                </Text>
                <Text
                  className="text-xs mt-0.5"
                  style={{ color: colors.textSecondary }}
                >
                  Connect with fellow gardeners
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setCreatePostModalVisible(true)}
              className="p-2 rounded-full"
              style={{ backgroundColor: colors.primary }}
            >
              <Ionicons name="add" size={18} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Content */}
      <FlatList
        data={posts}
        renderItem={({ item }) => <PostCard post={item} />}
        keyExtractor={(item) => item._id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        onEndReached={() => {
          if (hasMorePosts) {
            loadPosts();
          }
        }}
        onEndReachedThreshold={0.1}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 16,
          paddingBottom: 32,
        }}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        ListEmptyComponent={
          <View
            className="rounded-2xl shadow-sm border overflow-hidden p-8"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
            }}
          >
            <View className="items-center">
              <View
                className="w-16 h-16 rounded-full items-center justify-center mb-4"
                style={{ backgroundColor: colors.primaryLight }}
              >
                <Ionicons name="chatbubbles" size={32} color={colors.primary} />
              </View>
              <Text
                className="text-lg font-semibold mb-2 text-center"
                style={{ color: colors.text }}
              >
                No posts yet
              </Text>
              <Text
                className="text-center"
                style={{ color: colors.textSecondary }}
              >
                Be the first to share something with the community!
              </Text>
            </View>
          </View>
        }
      />

      {/* Modals */}
      <CreatePostModal
        visible={createPostModalVisible}
        onClose={() => setCreatePostModalVisible(false)}
        onSubmit={handleCreatePost}
        content={newPostContent}
        onContentChange={setNewPostContent}
        tags={newPostTags}
        onTagsChange={setNewPostTags}
        isLoading={creatingPost}
      />

      {/* Comment Modal */}
      <CommentModal
        visible={commentModalVisible}
        onClose={() => setCommentModalVisible(false)}
        postId={selectedPostId}
        postTitle={selectedPostTitle}
        onCommentAdded={handleCommentAdded}
      />
    </View>
  );
}
