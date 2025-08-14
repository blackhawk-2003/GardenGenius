const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const User = require("../models/User");
const Plant = require("../models/Plant");
const Identification = require("../models/Identification");
const Post = require("../models/Post");
const Event = require("../models/Event");

// Get comprehensive user stats
router.get("/", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    // Get plant statistics
    const totalPlants = await Plant.countDocuments({ userId: userId });
    const healthyPlants = await Plant.countDocuments({
      userId: userId,
      healthStatus: "healthy",
    });
    const plantsNeedingCare = await Plant.countDocuments({
      userId: userId,
      $or: [
        { nextWatering: { $lte: new Date() } },
        { nextFertilizing: { $lte: new Date() } },
      ],
    });

    // Get care task statistics
    const today = new Date();
    const startOfDay = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );
    const endOfDay = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      23,
      59,
      59
    );

    const todayTasks = await Plant.aggregate([
      { $match: { userId: userId } },
      {
        $project: {
          wateringDue: { $lte: ["$nextWatering", endOfDay] },
          fertilizingDue: { $lte: ["$nextFertilizing", endOfDay] },
        },
      },
      {
        $group: {
          _id: null,
          wateringTasks: { $sum: { $cond: ["$wateringDue", 1, 0] } },
          fertilizingTasks: { $sum: { $cond: ["$fertilizingDue", 1, 0] } },
        },
      },
    ]);

    // Get identification statistics
    const totalIdentifications = await Identification.countDocuments({
      user: userId,
    });
    const recentIdentifications = await Identification.countDocuments({
      user: userId,
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // Last 30 days
    });

    // Get community statistics
    const totalPosts = await Post.countDocuments({ author: userId });
    const totalLikes = await Post.aggregate([
      { $match: { author: userId } },
      { $group: { _id: null, totalLikes: { $sum: { $size: "$likes" } } } },
    ]);

    const totalComments = await Post.aggregate([
      { $match: { author: userId } },
      {
        $group: { _id: null, totalComments: { $sum: { $size: "$comments" } } },
      },
    ]);

    const eventsAttended = await Event.countDocuments({
      attendees: userId,
    });

    // Calculate streak (consecutive days with care activities)
    const careActivities = await Plant.aggregate([
      { $match: { userId: userId } },
      {
        $project: {
          lastWatered: "$lastWatered",
          lastFertilized: "$lastFertilized",
        },
      },
    ]);

    let currentStreak = 0;
    const todayStr = startOfDay.toISOString().split("T")[0];

    // Simple streak calculation (can be enhanced)
    const hasActivityToday = careActivities.some((activity) => {
      const lastWatered = activity.lastWatered
        ? new Date(activity.lastWatered).toISOString().split("T")[0]
        : null;
      const lastFertilized = activity.lastFertilized
        ? new Date(activity.lastFertilized).toISOString().split("T")[0]
        : null;

      return lastWatered === todayStr || lastFertilized === todayStr;
    });

    if (hasActivityToday) {
      currentStreak = 1; // Simplified - can be enhanced to calculate actual consecutive days
    }

    // Get plant categories distribution
    const plantCategories = await Plant.aggregate([
      { $match: { userId: userId } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Get monthly growth
    const monthlyGrowth = await Plant.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $limit: 6 }, // Last 6 months
    ]);

    const stats = {
      plants: {
        total: totalPlants,
        healthy: healthyPlants,
        needingCare: plantsNeedingCare,
        healthPercentage:
          totalPlants > 0 ? Math.round((healthyPlants / totalPlants) * 100) : 0,
      },
      tasks: {
        today: {
          watering: todayTasks[0]?.wateringTasks || 0,
          fertilizing: todayTasks[0]?.fertilizingTasks || 0,
          pruning: 0, // Not implemented in current Plant model
          repotting: 0, // Not implemented in current Plant model
          total:
            (todayTasks[0]?.wateringTasks || 0) +
            (todayTasks[0]?.fertilizingTasks || 0),
        },
      },
      identification: {
        total: totalIdentifications,
        recent: recentIdentifications,
      },
      community: {
        posts: totalPosts,
        likes: totalLikes[0]?.totalLikes || 0,
        comments: totalComments[0]?.totalComments || 0,
        eventsAttended: eventsAttended,
      },
      streak: {
        current: currentStreak,
        longest: 0, // Can be enhanced to track longest streak
      },
      categories: plantCategories,
      monthlyGrowth: monthlyGrowth,
    };

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch statistics",
    });
  }
});

// Get detailed plant stats
router.get("/plants", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const plantStats = await Plant.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: null,
          totalPlants: { $sum: 1 },
          averageAge: { $avg: { $subtract: [new Date(), "$createdAt"] } },
          totalValue: { $sum: "$estimatedValue" },
          categories: { $addToSet: "$category" },
          locations: { $addToSet: "$location" },
        },
      },
    ]);

    const healthDistribution = await Plant.aggregate([
      { $match: { userId: userId } },
      { $group: { _id: "$healthStatus", count: { $sum: 1 } } },
    ]);

    const sizeDistribution = await Plant.aggregate([
      { $match: { userId: userId } },
      { $group: { _id: "$size", count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      data: {
        overview: plantStats[0] || {},
        healthDistribution,
        sizeDistribution,
      },
    });
  } catch (error) {
    console.error("Error fetching plant stats:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch plant statistics",
    });
  }
});

// Get care activity stats
router.get("/care", protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const { period = "30" } = req.query; // days

    const startDate = new Date(
      Date.now() - parseInt(period) * 24 * 60 * 60 * 1000
    );

    const careStats = await Plant.aggregate([
      { $match: { userId: userId } },
      {
        $project: {
          wateringHistory: "$careHistory",
          fertilizingHistory: "$careHistory",
        },
      },
      {
        $project: {
          wateringCount: {
            $size: {
              $filter: {
                input: "$wateringHistory",
                cond: {
                  $and: [
                    { $gte: ["$$this.date", startDate] },
                    { $eq: ["$$this.type", "watering"] },
                  ],
                },
              },
            },
          },
          fertilizingCount: {
            $size: {
              $filter: {
                input: "$fertilizingHistory",
                cond: {
                  $and: [
                    { $gte: ["$$this.date", startDate] },
                    { $eq: ["$$this.type", "fertilizing"] },
                  ],
                },
              },
            },
          },
        },
      },
      {
        $group: {
          _id: null,
          totalWatering: { $sum: "$wateringCount" },
          totalFertilizing: { $sum: "$fertilizingCount" },
          totalPruning: { $sum: 0 }, // Not implemented in current Plant model
          totalRepotting: { $sum: 0 }, // Not implemented in current Plant model
        },
      },
    ]);

    res.json({
      success: true,
      data: careStats[0] || {
        totalWatering: 0,
        totalFertilizing: 0,
        totalPruning: 0,
        totalRepotting: 0,
      },
    });
  } catch (error) {
    console.error("Error fetching care stats:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch care statistics",
    });
  }
});

// Get community engagement stats
router.get("/community", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const communityStats = await Post.aggregate([
      { $match: { author: userId } },
      {
        $group: {
          _id: null,
          totalPosts: { $sum: 1 },
          totalLikes: { $sum: { $size: "$likes" } },
          totalComments: { $sum: { $size: "$comments" } },
          averageLikes: { $avg: { $size: "$likes" } },
          averageComments: { $avg: { $size: "$comments" } },
        },
      },
    ]);

    const recentActivity = await Post.find({ author: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("author", "name avatar");

    res.json({
      success: true,
      data: {
        overview: communityStats[0] || {},
        recentActivity,
      },
    });
  } catch (error) {
    console.error("Error fetching community stats:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch community statistics",
    });
  }
});

module.exports = router;
