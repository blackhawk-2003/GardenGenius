const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const Plant = require("../models/Plant");
const { protect } = require("../middleware/auth");

// Get all tasks for a user with filtering and pagination
router.get("/", protect, async (req, res) => {
  try {
    const {
      status,
      category,
      priority,
      page = 1,
      limit = 20,
      sortBy = "dueDate",
      sortOrder = "asc",
      search,
    } = req.query;

    const userId = req.user._id;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = { userId };
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    // Build sort object
    const sort = {};
    if (sortBy === "priority") {
      sort.priorityScore = sortOrder === "desc" ? -1 : 1;
    } else {
      sort[sortBy] = sortOrder === "desc" ? -1 : 1;
    }

    const tasks = await Task.find(filter)
      .populate("plantId", "name species imageUrl")
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Task.countDocuments(filter);

    res.json({
      success: true,
      data: tasks,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch tasks",
    });
  }
});

// Get today's tasks
router.get("/today", protect, async (req, res) => {
  try {
    const tasks = await Task.getTodayTasks(req.user._id);
    const overdueTasks = await Task.getOverdueTasks(req.user._id);

    // Combine and sort tasks
    const allTasks = [...overdueTasks, ...tasks];
    allTasks.sort((a, b) => {
      // Overdue tasks first
      if (a.isOverdue && !b.isOverdue) return -1;
      if (!a.isOverdue && b.isOverdue) return 1;
      // Then by priority
      if (a.priorityScore !== b.priorityScore) {
        return b.priorityScore - a.priorityScore;
      }
      // Then by due date
      return new Date(a.dueDate) - new Date(b.dueDate);
    });

    res.json({
      success: true,
      data: allTasks,
      count: allTasks.length,
    });
  } catch (error) {
    console.error("Get today's tasks error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch today's tasks",
    });
  }
});

// Get upcoming tasks
router.get("/upcoming", protect, async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const tasks = await Task.getUpcomingTasks(req.user._id, parseInt(days));

    res.json({
      success: true,
      data: tasks,
      count: tasks.length,
    });
  } catch (error) {
    console.error("Get upcoming tasks error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch upcoming tasks",
    });
  }
});

// Get overdue tasks
router.get("/overdue", protect, async (req, res) => {
  try {
    const tasks = await Task.getOverdueTasks(req.user._id);

    res.json({
      success: true,
      data: tasks,
      count: tasks.length,
    });
  } catch (error) {
    console.error("Get overdue tasks error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch overdue tasks",
    });
  }
});

// Create a new task
router.post("/", protect, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      dueDate,
      recurring,
      plantId,
      location,
      notes,
      tags,
      estimatedDuration,
      reminder,
    } = req.body;

    if (!title || !category || !dueDate) {
      return res.status(400).json({
        success: false,
        error: "Title, category, and due date are required",
      });
    }

    // Validate plantId if provided
    if (plantId) {
      const plant = await Plant.findOne({
        _id: plantId,
        userId: req.user._id,
      });
      if (!plant) {
        return res.status(400).json({
          success: false,
          error: "Invalid plant ID",
        });
      }
    }

    const task = await Task.create({
      userId: req.user._id,
      title,
      description: description || "",
      category,
      priority: priority || "medium",
      dueDate: new Date(dueDate),
      recurring: recurring || { type: "none" },
      plantId: plantId || null,
      location: location || "",
      notes: notes || "",
      tags: tags || [],
      estimatedDuration: estimatedDuration || 30,
      reminder: reminder || { enabled: true },
    });

    const populatedTask = await Task.findById(task._id).populate(
      "plantId",
      "name species imageUrl"
    );

    res.status(201).json({
      success: true,
      data: populatedTask,
      message: "Task created successfully",
    });
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create task",
    });
  }
});

// Get a specific task
router.get("/:id", protect, async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate("plantId", "name species imageUrl");

    if (!task) {
      return res.status(404).json({
        success: false,
        error: "Task not found",
      });
    }

    res.json({
      success: true,
      data: task,
    });
  } catch (error) {
    console.error("Get task error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch task",
    });
  }
});

// Update a task
router.put("/:id", protect, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      dueDate,
      recurring,
      plantId,
      location,
      notes,
      tags,
      estimatedDuration,
      reminder,
    } = req.body;

    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: "Task not found",
      });
    }

    // Validate plantId if provided
    if (plantId) {
      const plant = await Plant.findOne({
        _id: plantId,
        userId: req.user._id,
      });
      if (!plant) {
        return res.status(400).json({
          success: false,
          error: "Invalid plant ID",
        });
      }
    }

    // Update fields
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (category !== undefined) task.category = category;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = new Date(dueDate);
    if (recurring !== undefined) task.recurring = recurring;
    if (plantId !== undefined) task.plantId = plantId;
    if (location !== undefined) task.location = location;
    if (notes !== undefined) task.notes = notes;
    if (tags !== undefined) task.tags = tags;
    if (estimatedDuration !== undefined) task.estimatedDuration = estimatedDuration;
    if (reminder !== undefined) task.reminder = reminder;

    await task.save();

    const updatedTask = await Task.findById(task._id).populate(
      "plantId",
      "name species imageUrl"
    );

    res.json({
      success: true,
      data: updatedTask,
      message: "Task updated successfully",
    });
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update task",
    });
  }
});

// Complete a task
router.put("/:id/complete", protect, async (req, res) => {
  try {
    const { notes, actualDuration } = req.body;

    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: "Task not found",
      });
    }

    await task.complete(notes, actualDuration);

    const updatedTask = await Task.findById(task._id).populate(
      "plantId",
      "name species imageUrl"
    );

    res.json({
      success: true,
      data: updatedTask,
      message: "Task completed successfully",
    });
  } catch (error) {
    console.error("Complete task error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to complete task",
    });
  }
});

// Update task status
router.put("/:id/status", protect, async (req, res) => {
  try {
    const { status } = req.body;

    if (!["pending", "in-progress", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        error: "Invalid status",
      });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: "Task not found",
      });
    }

    task.status = status;
    if (status === "completed") {
      task.completedDate = new Date();
    }

    await task.save();

    const updatedTask = await Task.findById(task._id).populate(
      "plantId",
      "name species imageUrl"
    );

    res.json({
      success: true,
      data: updatedTask,
      message: "Task status updated successfully",
    });
  } catch (error) {
    console.error("Update task status error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update task status",
    });
  }
});

// Delete a task
router.delete("/:id", protect, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        error: "Task not found",
      });
    }

    res.json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete task",
    });
  }
});

// Get task statistics
router.get("/stats/overview", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const [
      totalTasks,
      pendingTasks,
      completedTasks,
      overdueTasks,
      todayTasks,
    ] = await Promise.all([
      Task.countDocuments({ userId }),
      Task.countDocuments({ userId, status: "pending" }),
      Task.countDocuments({ userId, status: "completed" }),
      Task.countDocuments({
        userId,
        status: { $in: ["pending", "in-progress"] },
        dueDate: { $lt: new Date() },
      }),
      Task.getTodayTasks(userId).then(tasks => tasks.length),
    ]);

    // Get tasks by category
    const categoryStats = await Task.aggregate([
      { $match: { userId } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Get tasks by priority
    const priorityStats = await Task.aggregate([
      { $match: { userId } },
      { $group: { _id: "$priority", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          total: totalTasks,
          pending: pendingTasks,
          completed: completedTasks,
          overdue: overdueTasks,
          today: todayTasks,
        },
        byCategory: categoryStats,
        byPriority: priorityStats,
      },
    });
  } catch (error) {
    console.error("Get task stats error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch task statistics",
    });
  }
});

module.exports = router; 