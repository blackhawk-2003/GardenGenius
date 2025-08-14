const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const User = require("../models/User");

// Get user profile
router.get("/profile", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Update user profile
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, email, avatar, bio, preferences } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update fields
    if (name) user.name = name;
    if (email) user.email = email;
    if (avatar !== undefined) user.avatar = avatar;
    if (bio !== undefined) user.bio = bio;
    if (preferences) user.preferences = { ...user.preferences, ...preferences };

    await user.save();

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Error updating user profile:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Get user stats
router.get("/stats", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      data: user.stats || {
        totalPlants: 0,
        healthyPlants: 0,
        plantsWatered: 0,
        daysStreak: 0,
      },
    });
  } catch (error) {
    console.error("Error fetching user stats:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Update user stats
router.put("/stats", protect, async (req, res) => {
  try {
    const { stats } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.stats = { ...user.stats, ...stats };
    await user.save();

    res.json({
      success: true,
      data: user.stats,
    });
  } catch (error) {
    console.error("Error updating user stats:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Get user preferences
router.get("/preferences", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      data: user.preferences || {
        notifications: true,
        darkMode: false,
        language: "en",
      },
    });
  } catch (error) {
    console.error("Error fetching user preferences:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Update user preferences
router.put("/preferences", protect, async (req, res) => {
  try {
    const { preferences } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.preferences = { ...user.preferences, ...preferences };
    await user.save();

    res.json({
      success: true,
      data: user.preferences,
    });
  } catch (error) {
    console.error("Error updating user preferences:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Update notification token
router.post("/notification-token", protect, async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: "Notification token is required",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        $set: {
          notificationToken: token,
          "preferences.notifications": true,
        },
      },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    res.json({
      success: true,
      data: user,
      message: "Notification token updated successfully",
    });
  } catch (error) {
    console.error("Update notification token error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update notification token",
    });
  }
});

module.exports = router;
