import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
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
import { router } from "expo-router";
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
  likes: Array<{ user: string; date: string }>;
  comments: Array<{
    _id: string;
    user: {
      _id: string;
      name: string;
      avatar?: string;
    };
    content: string;
    date: string;
  }>;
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

interface Event {
  _id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  maxAttendees: number;
  attendees: Array<{
    user: {
      _id: string;
      name: string;
      avatar?: string;
    };
    date: string;
  }>;
  organizer: {
    _id: string;
    name: string;
    avatar?: string;
  };
  imageUrl?: string;
  category: string;
  tags: string[];
  isOnline: boolean;
  onlineLink?: string;
  price: number;
  status: string;
  attendeeCount: number;
  availableSpots: number;
  isFull: boolean;
}

type TabType = "posts" | "events";

export default function CommunityScreen() {
  const { user } = useAuthStore();
  const { colors } = useThemeStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("posts");

  // Posts state
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsPage, setPostsPage] = useState(1);
  const [hasMorePosts, setHasMorePosts] = useState(true);

  // Events state
  const [events, setEvents] = useState<Event[]>([]);
  const [eventsPage, setEventsPage] = useState(1);
  const [hasMoreEvents, setHasMoreEvents] = useState(true);

  // Create post modal
  const [createPostModalVisible, setCreatePostModalVisible] = useState(false);
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostTags, setNewPostTags] = useState("");
  const [creatingPost, setCreatingPost] = useState(false);

  // Create event modal
  const [createEventModalVisible, setCreateEventModalVisible] = useState(false);
  const [newEventData, setNewEventData] = useState({
    title: "",
    description: "",
    date: "",
    location: "",
    maxAttendees: "",
    category: "other",
    tags: "",
    isOnline: false,
    onlineLink: "",
    price: "0",
  });
  const [creatingEvent, setCreatingEvent] = useState(false);

  // Comment modal
  const [commentModalVisible, setCommentModalVisible] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string>("");
  const [selectedPostTitle, setSelectedPostTitle] = useState<string>("");

  useEffect(() => {
    if (user) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadPosts(true), loadEvents(true)]);
    } catch (error) {
      console.error("Error loading community data:", error);
      Alert.alert("Error", "Failed to load community data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadPosts = async (reset = false) => {
    try {
      const page = reset ? 1 : postsPage;
      const response = await api.getCommunityPosts(page, 10);
      if (response.success) {
        if (reset) {
          setPosts(response.data);
          setPostsPage(1);
        } else {
          setPosts([...posts, ...response.data]);
          setPostsPage(page + 1);
        }
        setHasMorePosts(response.data.length === 10);
      } else {
        console.error("Failed to load posts:", response.error);
      }
    } catch (error) {
      console.error("Error loading posts:", error);
    }
  };

  const loadEvents = async (reset = false) => {
    try {
      const page = reset ? 1 : eventsPage;
      const response = await api.getEvents(page, 10);
      if (response.success) {
        if (reset) {
          setEvents(response.data);
          setEventsPage(1);
        } else {
          setEvents([...events, ...response.data]);
          setEventsPage(page + 1);
        }
        setHasMoreEvents(response.data.length === 10);
      } else {
        console.error("Failed to load events:", response.error);
      }
    } catch (error) {
      console.error("Error loading events:", error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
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

  const handleCreateEvent = async () => {
    const { title, description, date, location, maxAttendees } = newEventData;

    if (
      !title.trim() ||
      !description.trim() ||
      !date ||
      !location.trim() ||
      !maxAttendees
    ) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    try {
      setCreatingEvent(true);
      const tags = newEventData.tags.trim()
        ? newEventData.tags.split(",").map((tag) => tag.trim())
        : [];

      const eventData = {
        ...newEventData,
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        maxAttendees: parseInt(maxAttendees),
        tags,
        price: parseFloat(newEventData.price),
      };

      const response = await api.createEvent(eventData);
      if (response.success) {
        Alert.alert("Success", "Event created successfully!");
        setCreateEventModalVisible(false);
        setNewEventData({
          title: "",
          description: "",
          date: "",
          location: "",
          maxAttendees: "",
          category: "other",
          tags: "",
          isOnline: false,
          onlineLink: "",
          price: "0",
        });
        await loadEvents(true);
      } else {
        Alert.alert("Error", "Failed to create event. Please try again.");
      }
    } catch (error) {
      console.error("Error creating event:", error);
      Alert.alert("Error", "Failed to create event. Please try again.");
    } finally {
      setCreatingEvent(false);
    }
  };

  const handleLikePost = async (postId: string) => {
    try {
      const response = await api.likePost(postId);
      if (response.success) {
        // Update the post in the list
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

  const handleAttendEvent = async (eventId: string) => {
    try {
      const response = await api.attendEvent(eventId);
      if (response.success) {
        // Update the event in the list
        setEvents(
          events.map((event) => {
            if (event._id === eventId) {
              return {
                ...event,
                attendees: response.data.attendees,
                attendeeCount: response.data.attendeeCount,
              };
            }
            return event;
          })
        );
      }
    } catch (error) {
      console.error("Error attending event:", error);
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
    // Reload posts to update comment count
    loadPosts(true);
  };

  const handleEventPress = (eventId: string) => {
    // Navigate to event details screen (we'll create this later)
    console.log("Navigate to event details:", eventId);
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

  const formatEventDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderPost = ({ item: post }: { item: Post }) => {
    const isLiked = post.likes.some((like) => like.user === user?._id);

    return (
      <TouchableOpacity
        className="p-4 rounded-xl shadow-sm border mb-4"
        style={{
          backgroundColor: colors.surface,
          borderColor: colors.border,
        }}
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
          className="text-sm mb-3"
          style={{ color: colors.textSecondary }}
          numberOfLines={3}
        >
          {post.content}
        </Text>

        {post.imageUrl && (
          <Image
            source={{ uri: post.imageUrl }}
            className="w-full h-48 rounded-lg mb-3"
            resizeMode="cover"
          />
        )}

        {post.plantReference && (
          <View
            className="p-3 rounded-lg mb-3"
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
                <Text className="font-semibold" style={{ color: colors.text }}>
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
                key={index}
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
            className="mb-3 p-3 rounded-lg"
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
              className="flex-row items-center p-2 rounded-lg"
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
              className="flex-row items-center p-2 rounded-lg"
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
    );
  };

  const renderEvent = ({ item: event }: { item: Event }) => {
    const isAttending = event.attendees.some(
      (attendee) => attendee.user._id === user?._id
    );

    return (
      <TouchableOpacity
        className="p-4 rounded-xl shadow-sm border mb-4"
        style={{
          backgroundColor: colors.surface,
          borderColor: colors.border,
        }}
        onPress={() => handleEventPress(event._id)}
      >
        {event.imageUrl && (
          <Image
            source={{ uri: event.imageUrl }}
            className="w-full h-32 rounded-lg mb-3"
            resizeMode="cover"
          />
        )}

        <View className="flex-row items-center mb-2">
          <View
            className="px-2 py-1 rounded-full mr-2"
            style={{ backgroundColor: colors.primaryLight }}
          >
            <Text
              className="text-xs font-medium"
              style={{ color: colors.primary }}
            >
              {event.category.replace("-", " ").toUpperCase()}
            </Text>
          </View>
          {event.isOnline && (
            <View
              className="px-2 py-1 rounded-full"
              style={{ backgroundColor: colors.success + "20" }}
            >
              <Text
                className="text-xs font-medium"
                style={{ color: colors.success }}
              >
                ONLINE
              </Text>
            </View>
          )}
        </View>

        <Text
          className="text-lg font-semibold mb-2"
          style={{ color: colors.text }}
        >
          {event.title}
        </Text>
        <Text
          className="text-sm mb-3"
          style={{ color: colors.textSecondary }}
          numberOfLines={2}
        >
          {event.description}
        </Text>

        <View className="space-y-2 mb-3">
          <View className="flex-row items-center">
            <Ionicons
              name="calendar-outline"
              size={16}
              color={colors.textSecondary}
            />
            <Text
              className="ml-2 text-sm"
              style={{ color: colors.textSecondary }}
            >
              {formatEventDate(event.date)}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons
              name="location-outline"
              size={16}
              color={colors.textSecondary}
            />
            <Text
              className="ml-2 text-sm"
              style={{ color: colors.textSecondary }}
            >
              {event.location}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons
              name="people-outline"
              size={16}
              color={colors.textSecondary}
            />
            <Text
              className="ml-2 text-sm"
              style={{ color: colors.textSecondary }}
            >
              {event.attendeeCount}/{event.maxAttendees} attendees
            </Text>
          </View>
          {event.price > 0 && (
            <View className="flex-row items-center">
              <Ionicons
                name="card-outline"
                size={16}
                color={colors.textSecondary}
              />
              <Text
                className="ml-2 text-sm"
                style={{ color: colors.textSecondary }}
              >
                ${event.price}
              </Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          onPress={() => handleAttendEvent(event._id)}
          disabled={event.isFull && !isAttending}
          className={`py-2 px-4 rounded-lg ${
            event.isFull && !isAttending ? "opacity-50" : ""
          }`}
          style={{
            backgroundColor: isAttending ? colors.error : colors.primary,
          }}
        >
          <Text className="text-center font-semibold text-white">
            {event.isFull && !isAttending
              ? "Full"
              : isAttending
              ? "Leave Event"
              : "Join Event"}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderCreatePostModal = () => (
    <Modal
      visible={createPostModalVisible}
      transparent={false}
      animationType="slide"
      onRequestClose={() => setCreatePostModalVisible(false)}
    >
      <View className="flex-1" style={{ backgroundColor: colors.background }}>
        <View
          className="flex-row items-center justify-between p-4 border-b"
          style={{ borderBottomColor: colors.border }}
        >
          <TouchableOpacity
            onPress={() => setCreatePostModalVisible(false)}
            className="p-2 rounded-full"
            style={{ backgroundColor: colors.surfaceSecondary }}
          >
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text className="text-xl font-bold" style={{ color: colors.text }}>
            Create Post
          </Text>
          <TouchableOpacity
            onPress={handleCreatePost}
            disabled={creatingPost}
            className="p-2 rounded-full"
            style={{
              backgroundColor: creatingPost ? colors.textMuted : colors.primary,
            }}
          >
            {creatingPost ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Ionicons name="checkmark" size={24} color="white" />
            )}
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView className="flex-1 p-4">
            <TextInput
              value={newPostContent}
              onChangeText={setNewPostContent}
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

            <View className="mb-4">
              <Text
                className="text-sm font-semibold mb-2"
                style={{ color: colors.text }}
              >
                Tags (comma separated)
              </Text>
              <TextInput
                value={newPostTags}
                onChangeText={setNewPostTags}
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
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );

  const renderCreateEventModal = () => (
    <Modal
      visible={createEventModalVisible}
      transparent={false}
      animationType="slide"
      onRequestClose={() => setCreateEventModalVisible(false)}
    >
      <View className="flex-1" style={{ backgroundColor: colors.background }}>
        <View
          className="flex-row items-center justify-between p-4 border-b"
          style={{ borderBottomColor: colors.border }}
        >
          <TouchableOpacity
            onPress={() => setCreateEventModalVisible(false)}
            className="p-2 rounded-full"
            style={{ backgroundColor: colors.surfaceSecondary }}
          >
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text className="text-xl font-bold" style={{ color: colors.text }}>
            Create Event
          </Text>
          <TouchableOpacity
            onPress={handleCreateEvent}
            disabled={creatingEvent}
            className="p-2 rounded-full"
            style={{
              backgroundColor: creatingEvent
                ? colors.textMuted
                : colors.primary,
            }}
          >
            {creatingEvent ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Ionicons name="checkmark" size={24} color="white" />
            )}
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView className="flex-1 p-4">
            <View className="space-y-4">
              <View>
                <Text
                  className="text-sm font-semibold mb-2"
                  style={{ color: colors.text }}
                >
                  Event Title *
                </Text>
                <TextInput
                  value={newEventData.title}
                  onChangeText={(text) =>
                    setNewEventData({ ...newEventData, title: text })
                  }
                  placeholder="Enter event title"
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

              <View>
                <Text
                  className="text-sm font-semibold mb-2"
                  style={{ color: colors.text }}
                >
                  Description *
                </Text>
                <TextInput
                  value={newEventData.description}
                  onChangeText={(text) =>
                    setNewEventData({ ...newEventData, description: text })
                  }
                  placeholder="Describe your event"
                  placeholderTextColor={colors.textMuted}
                  multiline
                  numberOfLines={3}
                  className="px-4 py-3 rounded-xl text-base"
                  style={{
                    backgroundColor: colors.surfaceSecondary,
                    color: colors.text,
                    borderColor: colors.border,
                    borderWidth: 1,
                    minHeight: 80,
                    textAlignVertical: "top",
                  }}
                />
              </View>

              <View>
                <Text
                  className="text-sm font-semibold mb-2"
                  style={{ color: colors.text }}
                >
                  Date & Time *
                </Text>
                <TextInput
                  value={newEventData.date}
                  onChangeText={(text) =>
                    setNewEventData({ ...newEventData, date: text })
                  }
                  placeholder="YYYY-MM-DD HH:MM"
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

              <View>
                <Text
                  className="text-sm font-semibold mb-2"
                  style={{ color: colors.text }}
                >
                  Location *
                </Text>
                <TextInput
                  value={newEventData.location}
                  onChangeText={(text) =>
                    setNewEventData({ ...newEventData, location: text })
                  }
                  placeholder="Event location"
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

              <View>
                <Text
                  className="text-sm font-semibold mb-2"
                  style={{ color: colors.text }}
                >
                  Max Attendees *
                </Text>
                <TextInput
                  value={newEventData.maxAttendees}
                  onChangeText={(text) =>
                    setNewEventData({ ...newEventData, maxAttendees: text })
                  }
                  placeholder="50"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  className="px-4 py-3 rounded-xl text-base"
                  style={{
                    backgroundColor: colors.surfaceSecondary,
                    color: colors.text,
                    borderColor: colors.border,
                    borderWidth: 1,
                  }}
                />
              </View>

              <View>
                <Text
                  className="text-sm font-semibold mb-2"
                  style={{ color: colors.text }}
                >
                  Price ($)
                </Text>
                <TextInput
                  value={newEventData.price}
                  onChangeText={(text) =>
                    setNewEventData({ ...newEventData, price: text })
                  }
                  placeholder="0"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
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
          </ScrollView>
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
            <View className="flex-row space-x-2">
              <TouchableOpacity
                onPress={() => {
                  if (activeTab === "posts") {
                    setCreatePostModalVisible(true);
                  } else if (activeTab === "events") {
                    setCreateEventModalVisible(true);
                  }
                }}
                className="p-2 rounded-full"
                style={{ backgroundColor: colors.primary }}
              >
                <Ionicons name="add" size={18} color="white" />
              </TouchableOpacity>

              {/* Seed data button for testing */}
              <TouchableOpacity
                onPress={async () => {
                  try {
                    if (activeTab === "posts") {
                      const response = await api.createSamplePosts();
                      if (response.success) {
                        Alert.alert("Success", "Sample posts created!");
                        await loadPosts(true);
                      }
                    } else if (activeTab === "events") {
                      const response = await api.createSampleEvents();
                      if (response.success) {
                        Alert.alert("Success", "Sample events created!");
                        await loadEvents(true);
                      }
                    }
                  } catch (error) {
                    Alert.alert("Error", "Failed to create sample data");
                  }
                }}
                className="p-2 rounded-full"
                style={{ backgroundColor: colors.warning }}
              >
                <Ionicons name="leaf" size={18} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* Tab Navigation */}
      <View
        className="px-4 py-3 border-b"
        style={{
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
        }}
      >
        <View className="flex-row space-x-2">
          {[
            { key: "posts", label: "Posts", icon: "chatbubbles" },
            { key: "events", label: "Events", icon: "calendar" },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              className={`flex-1 py-2 px-3 rounded-lg flex-row items-center justify-center space-x-1`}
              style={{
                backgroundColor:
                  activeTab === tab.key
                    ? colors.primary
                    : colors.surfaceSecondary,
              }}
              onPress={() => setActiveTab(tab.key as TabType)}
            >
              <Ionicons
                name={tab.icon as any}
                size={16}
                color={activeTab === tab.key ? "white" : colors.textSecondary}
              />
              <Text
                className="text-sm font-medium"
                style={{
                  color: activeTab === tab.key ? "white" : colors.textSecondary,
                }}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Content */}
      {activeTab === "posts" && (
        <FlatList
          data={posts}
          renderItem={renderPost}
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
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-20">
              <Ionicons
                name="chatbubbles-outline"
                size={64}
                color={colors.textMuted}
              />
              <Text
                className="text-lg font-semibold mt-4 mb-2"
                style={{ color: colors.text }}
              >
                No posts yet
              </Text>
              <Text
                className="text-sm text-center"
                style={{ color: colors.textSecondary }}
              >
                Be the first to share something with the community!
              </Text>
            </View>
          }
        />
      )}

      {activeTab === "events" && (
        <FlatList
          data={events}
          renderItem={renderEvent}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
          onEndReached={() => {
            if (hasMoreEvents) {
              loadEvents();
            }
          }}
          onEndReachedThreshold={0.1}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-20">
              <Ionicons
                name="calendar-outline"
                size={64}
                color={colors.textMuted}
              />
              <Text
                className="text-lg font-semibold mt-4 mb-2"
                style={{ color: colors.text }}
              >
                No events yet
              </Text>
              <Text
                className="text-sm text-center"
                style={{ color: colors.textSecondary }}
              >
                No events scheduled at the moment.
              </Text>
            </View>
          }
        />
      )}

      {/* Modals */}
      {renderCreatePostModal()}
      {renderCreateEventModal()}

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
