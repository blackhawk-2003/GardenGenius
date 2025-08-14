const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { generateToken, protect } = require("../middleware/auth");

// Register a new user
router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: "User already exists",
      });
    }

    // Create new user
    const user = await User.create({
      name,
      email,
      password,
    });

    if (user) {
             res.status(201).json({
         success: true,
         data: {
           user: {
             id: user._id,
             name: user.name,
             email: user.email,
             avatar: user.avatar,
             bio: user.bio,
           },
           token: generateToken(user._id),
         },
         message: "User registered successfully",
       });
    } else {
      res.status(400).json({
        success: false,
        error: "Invalid user data",
      });
    }
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to register user",
      message: error.message,
    });
  }
});

// Login user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Missing email or password",
      });
    }

    // Find user by email
    const user = await User.findOne({ email });

    if (user && (await user.comparePassword(password))) {
      // Update last login
      user.lastLogin = new Date();
      await user.save();

      res.json({
        success: true,
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            bio: user.bio,
            preferences: user.preferences,
            stats: user.stats,
          },
          token: generateToken(user._id),
        },
        message: "Login successful",
      });
    } else {
      res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to login",
      message: error.message,
    });
  }
});

// Get current user (protected route)
router.get("/me", protect, async (req, res) => {
  try {
    res.json({
      success: true,
      data: req.user,
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to get user",
      message: error.message,
    });
  }
});

// Update user profile (protected route)
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, avatar, bio, preferences } = req.body;

    const user = await User.findById(req.user._id);

    if (user) {
      user.name = name || user.name;
      user.avatar = avatar !== undefined ? avatar : user.avatar;
      user.bio = bio !== undefined ? bio : user.bio;

      if (preferences) {
        user.preferences = { ...user.preferences, ...preferences };
      }

      const updatedUser = await user.save();

      res.json({
        success: true,
        data: updatedUser,
        message: "Profile updated successfully",
      });
    } else {
      res.status(404).json({
        success: false,
        error: "User not found",
      });
    }
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update profile",
      message: error.message,
    });
  }
});

// Logout user
router.post("/logout", (req, res) => {
  try {
    // In a real app, you might want to blacklist the token
    res.json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to logout",
      message: error.message,
    });
  }
});

module.exports = router;
