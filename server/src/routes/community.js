const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const Post = require("../models/Post");
const Event = require("../models/Event");
const User = require("../models/User");

// ==================== POSTS ====================

// Get all community posts
router.get("/posts", protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, tag, author } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    if (tag) {
      query.tags = { $in: [tag.toLowerCase()] };
    }

    if (author) {
      query.author = author;
    }

    const posts = await Post.find(query)
      .populate("author", "name avatar")
      .populate("comments.user", "name avatar")
      .populate("plantReference", "name species imageUrl")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Post.countDocuments(query);

    res.json({
      success: true,
      data: posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Get single post
router.get("/posts/:postId", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId)
      .populate("author", "name avatar")
      .populate("comments.user", "name avatar")
      .populate("plantReference", "name species imageUrl");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    console.error("Error fetching post:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Create a new post
router.post("/posts", protect, async (req, res) => {
  try {
    const { content, imageUrl, tags, plantReference } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Post content is required",
      });
    }

    const post = new Post({
      author: req.user.id,
      content: content.trim(),
      imageUrl,
      tags: tags || [],
      plantReference,
    });

    await post.save();

    // Populate author info
    await post.populate("author", "name avatar");

    res.status(201).json({
      success: true,
      data: post,
    });
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Update post
router.put("/posts/:postId", protect, async (req, res) => {
  try {
    const { content, imageUrl, tags, plantReference } = req.body;

    const post = await Post.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Check if user is the author
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this post",
      });
    }

    if (content) post.content = content.trim();
    if (imageUrl !== undefined) post.imageUrl = imageUrl;
    if (tags) post.tags = tags;
    if (plantReference !== undefined) post.plantReference = plantReference;

    await post.save();
    await post.populate("author", "name avatar");

    res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    console.error("Error updating post:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Delete post
router.delete("/posts/:postId", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Check if user is the author
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this post",
      });
    }

    await post.remove();

    res.json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Like/unlike a post
router.post("/posts/:postId/like", protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const existingLike = post.likes.find(
      (like) => like.user.toString() === req.user.id
    );

    if (existingLike) {
      // Unlike
      await post.removeLike(req.user.id);
    } else {
      // Like
      await post.addLike(req.user.id);
    }

    await post.populate("author", "name avatar");

    res.json({
      success: true,
      data: {
        likes: post.likes,
        likeCount: post.likeCount,
        isLiked: !existingLike,
      },
    });
  } catch (error) {
    console.error("Error liking/unliking post:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Add comment to a post
router.post("/posts/:postId/comments", protect, async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Comment content is required",
      });
    }

    const post = await Post.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    await post.addComment(req.user.id, content.trim());
    await post.populate("comments.user", "name avatar");

    const newComment = post.comments[post.comments.length - 1];

    res.status(201).json({
      success: true,
      data: newComment,
    });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Delete comment
router.delete(
  "/posts/:postId/comments/:commentId",
  protect,
  async (req, res) => {
    try {
      const post = await Post.findById(req.params.postId);
      if (!post) {
        return res.status(404).json({
          success: false,
          message: "Post not found",
        });
      }

      const comment = post.comments.id(req.params.commentId);
      if (!comment) {
        return res.status(404).json({
          success: false,
          message: "Comment not found",
        });
      }

      // Check if user is the comment author or post author
      if (
        comment.user.toString() !== req.user.id &&
        post.author.toString() !== req.user.id
      ) {
        return res.status(403).json({
          success: false,
          message: "Not authorized to delete this comment",
        });
      }

      comment.remove();
      await post.save();

      res.json({
        success: true,
        message: "Comment deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  }
);

// ==================== EVENTS ====================

// Get community events
router.get("/events", protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, category, status } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    if (category) {
      query.category = category;
    }

    if (status) {
      query.status = status;
    } else {
      // Default to upcoming events
      query.date = { $gte: new Date() };
    }

    const events = await Event.find(query)
      .populate("organizer", "name avatar")
      .populate("attendees.user", "name avatar")
      .sort({ date: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Event.countDocuments(query);

    res.json({
      success: true,
      data: events,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Get single event
router.get("/events/:eventId", protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId)
      .populate("organizer", "name avatar")
      .populate("attendees.user", "name avatar");

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    res.json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error("Error fetching event:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Create event
router.post("/events", protect, async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      location,
      maxAttendees,
      category,
      tags,
      isOnline,
      onlineLink,
      price,
      imageUrl,
    } = req.body;

    if (!title || !description || !date || !location || !maxAttendees) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    const event = new Event({
      title,
      description,
      date: new Date(date),
      location,
      maxAttendees,
      organizer: req.user.id,
      category,
      tags,
      isOnline,
      onlineLink,
      price,
      imageUrl,
    });

    await event.save();
    await event.populate("organizer", "name avatar");

    res.status(201).json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error("Error creating event:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Update event
router.put("/events/:eventId", protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // Check if user is the organizer
    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this event",
      });
    }

    const updateFields = [
      "title",
      "description",
      "date",
      "location",
      "maxAttendees",
      "category",
      "tags",
      "isOnline",
      "onlineLink",
      "price",
      "imageUrl",
      "status",
    ];

    updateFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === "date") {
          event[field] = new Date(req.body[field]);
        } else {
          event[field] = req.body[field];
        }
      }
    });

    await event.save();
    await event.populate("organizer", "name avatar");

    res.json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error("Error updating event:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Delete event
router.delete("/events/:eventId", protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // Check if user is the organizer
    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this event",
      });
    }

    await event.remove();

    res.json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting event:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Join/leave event
router.post("/events/:eventId/attend", protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    const isAttending = event.isUserAttending(req.user.id);

    if (isAttending) {
      // Leave event
      await event.removeAttendee(req.user.id);
    } else {
      // Join event
      if (event.isFull) {
        return res.status(400).json({
          success: false,
          message: "Event is full",
        });
      }
      await event.addAttendee(req.user.id);
    }

    await event.populate("attendees.user", "name avatar");

    res.json({
      success: true,
      data: {
        attendees: event.attendees,
        attendeeCount: event.attendeeCount,
        isAttending: !isAttending,
      },
    });
  } catch (error) {
    console.error("Error joining/leaving event:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// ==================== SAMPLE DATA CREATION ====================

// Create sample posts (for testing)
router.post("/seed/posts", protect, async (req, res) => {
  try {
    const samplePosts = [
      {
        author: req.user.id,
        content: "Just got my first succulent! Any tips for a beginner? 🌱",
        tags: ["succulents", "beginner", "tips"],
        imageUrl: null,
      },
      {
        author: req.user.id,
        content:
          "My monstera is growing so well! The new leaves are absolutely beautiful. Anyone else love watching their plants grow?",
        tags: ["monstera", "growth", "indoor-plants"],
        imageUrl: null,
      },
      {
        author: req.user.id,
        content:
          "Finally figured out the perfect watering schedule for my collection. Consistency is key! 💧",
        tags: ["watering", "care", "schedule"],
        imageUrl: null,
      },
      {
        author: req.user.id,
        content:
          "Garden update: Tomatoes are thriving, herbs are ready for harvest, and the flowers are blooming! Spring is here! 🌸",
        tags: ["garden", "tomatoes", "herbs", "spring"],
        imageUrl: null,
      },
      {
        author: req.user.id,
        content:
          "Question: What's your favorite indoor plant that's easy to care for? Looking to expand my collection!",
        tags: ["indoor-plants", "easy-care", "recommendations"],
        imageUrl: null,
      },
    ];

    const createdPosts = [];
    for (const postData of samplePosts) {
      const post = new Post(postData);
      await post.save();
      await post.populate("author", "name avatar");
      createdPosts.push(post);
    }

    res.status(201).json({
      success: true,
      data: createdPosts,
      message: "Sample posts created successfully",
    });
  } catch (error) {
    console.error("Error creating sample posts:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Create sample events (for testing)
router.post("/seed/events", protect, async (req, res) => {
  try {
    const sampleEvents = [
      {
        title: "Spring Garden Workshop",
        description:
          "Join us for a hands-on workshop where you'll learn essential spring gardening techniques, from soil preparation to planting strategies. Perfect for beginners and intermediate gardeners!",
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        location: "Community Garden Center, 123 Green Street",
        maxAttendees: 25,
        organizer: req.user.id,
        category: "workshop",
        tags: ["spring", "workshop", "beginners"],
        isOnline: false,
        price: 15,
        imageUrl: null,
      },
      {
        title: "Plant Swap Meetup",
        description:
          "Bring your extra plants, cuttings, or seeds to swap with fellow gardeners. A great way to expand your collection and meet local plant enthusiasts!",
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        location: "Botanical Gardens, 456 Nature Way",
        maxAttendees: 50,
        organizer: req.user.id,
        category: "plant-swap",
        tags: ["swap", "meetup", "community"],
        isOnline: false,
        price: 0,
        imageUrl: null,
      },
      {
        title: "Indoor Plant Care Webinar",
        description:
          "Learn the secrets to keeping your indoor plants healthy and thriving. We'll cover lighting, watering, humidity, and common problems.",
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        location: "Online - Zoom",
        maxAttendees: 100,
        organizer: req.user.id,
        category: "expert-talk",
        tags: ["indoor-plants", "webinar", "care"],
        isOnline: true,
        onlineLink: "https://zoom.us/j/123456789",
        price: 0,
        imageUrl: null,
      },
    ];

    const createdEvents = [];
    for (const eventData of sampleEvents) {
      const event = new Event(eventData);
      await event.save();
      await event.populate("organizer", "name avatar");
      createdEvents.push(event);
    }

    res.status(201).json({
      success: true,
      data: createdEvents,
      message: "Sample events created successfully",
    });
  } catch (error) {
    console.error("Error creating sample events:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

module.exports = router;
