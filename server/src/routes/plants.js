const express = require("express");
const router = express.Router();
const Plant = require("../models/Plant");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

// Middleware to calculate and update health status based on due dates
const calculateHealthStatus = (plant) => {
  const now = new Date();
  const nextWatering = new Date(plant.nextWatering);
  const nextFertilizing = plant.nextFertilizing
    ? new Date(plant.nextFertilizing)
    : null;

  // Check if watering is overdue
  const wateringOverdue = nextWatering < now;
  const wateringDaysOverdue = wateringOverdue
    ? Math.floor(
        (now.getTime() - nextWatering.getTime()) / (1000 * 60 * 60 * 24)
      )
    : 0;

  // Check if fertilizing is overdue
  const fertilizingOverdue = nextFertilizing && nextFertilizing < now;
  const fertilizingDaysOverdue = fertilizingOverdue
    ? Math.floor(
        (now.getTime() - nextFertilizing.getTime()) / (1000 * 60 * 60 * 24)
      )
    : 0;

  // Determine health status
  let newHealthStatus = "healthy";
  if (wateringDaysOverdue > 7 || fertilizingDaysOverdue > 14) {
    newHealthStatus = "sick";
  } else if (wateringDaysOverdue > 2 || fertilizingDaysOverdue > 7) {
    newHealthStatus = "needs-care";
  }

  return newHealthStatus;
};

// Get all plants for a user (protected route)
router.get("/", protect, async (req, res) => {
  try {
    const plants = await Plant.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });

    // Calculate and update health status for each plant
    const updatedPlants = [];
    for (const plant of plants) {
      const calculatedHealth = calculateHealthStatus(plant);

      // Only update if health status has changed
      if (plant.healthStatus !== calculatedHealth) {
        plant.healthStatus = calculatedHealth;
        plant.healthHistory.push({
          status: calculatedHealth,
          date: new Date(),
          notes: `Auto-updated based on care schedule - Watering overdue: ${Math.floor(
            (new Date() - new Date(plant.nextWatering)) / (1000 * 60 * 60 * 24)
          )} days, Fertilizing overdue: ${
            plant.nextFertilizing
              ? Math.floor(
                  (new Date() - new Date(plant.nextFertilizing)) /
                    (1000 * 60 * 60 * 24)
                )
              : 0
          } days`,
        });
        await plant.save();
      }

      updatedPlants.push(plant);
    }

    // Update user stats based on updated health statuses
    const healthyPlants = updatedPlants.filter(
      (plant) => plant.healthStatus === "healthy"
    ).length;
    await User.findByIdAndUpdate(req.user._id, {
      "stats.totalPlants": updatedPlants.length,
      "stats.healthyPlants": healthyPlants,
    });

    res.json({
      success: true,
      data: updatedPlants,
      count: updatedPlants.length,
    });
  } catch (error) {
    console.error("Get plants error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch plants",
      message: error.message,
    });
  }
});

// Get a specific plant (protected route)
router.get("/:id", protect, async (req, res) => {
  try {
    const plant = await Plant.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!plant) {
      return res.status(404).json({
        success: false,
        error: "Plant not found",
      });
    }

    res.json({
      success: true,
      data: plant,
    });
  } catch (error) {
    console.error("Get plant error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch plant",
      message: error.message,
    });
  }
});

// Create a new plant (protected route)
router.post("/", protect, async (req, res) => {
  try {
    const {
      name,
      species,
      location,
      category,
      wateringFrequency,
      fertilizingFrequency,
      notes,
      imageUrl,
    } = req.body;

    if (!name || !species) {
      return res.status(400).json({
        success: false,
        error: "Name and species are required",
      });
    }

    // Calculate next watering date
    const nextWatering = new Date(
      Date.now() + (wateringFrequency || 7) * 24 * 60 * 60 * 1000
    );
    const nextFertilizing = new Date(
      Date.now() + (fertilizingFrequency || 30) * 24 * 60 * 60 * 1000
    );

    const plant = await Plant.create({
      name,
      species,
      location: location || "",
      category: category || "Indoor",
      wateringFrequency: wateringFrequency || 7,
      fertilizingFrequency: fertilizingFrequency || 30,
      notes: notes || "",
      imageUrl: imageUrl || null,
      nextWatering,
      nextFertilizing,
      userId: req.user._id,
    });

    // Update user stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { "stats.totalPlants": 1, "stats.healthyPlants": 1 },
    });

    res.status(201).json({
      success: true,
      data: plant,
      message: "Plant created successfully",
    });
  } catch (error) {
    console.error("Create plant error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create plant",
      message: error.message,
    });
  }
});

// Update a plant (protected route)
router.put("/:id", protect, async (req, res) => {
  try {
    const updateData = req.body;

    const plant = await Plant.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id,
      },
      updateData,
      { new: true, runValidators: true }
    );

    if (!plant) {
      return res.status(404).json({
        success: false,
        error: "Plant not found",
      });
    }

    res.json({
      success: true,
      data: plant,
      message: "Plant updated successfully",
    });
  } catch (error) {
    console.error("Update plant error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update plant",
      message: error.message,
    });
  }
});

// Delete a plant (protected route)
router.delete("/:id", protect, async (req, res) => {
  try {
    const plant = await Plant.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!plant) {
      return res.status(404).json({
        success: false,
        error: "Plant not found",
      });
    }

    // Update user stats
    const decrementHealthy = plant.healthStatus === "healthy" ? 1 : 0;
    await User.findByIdAndUpdate(req.user._id, {
      $inc: {
        "stats.totalPlants": -1,
        "stats.healthyPlants": -decrementHealthy,
      },
    });

    res.json({
      success: true,
      message: "Plant deleted successfully",
    });
  } catch (error) {
    console.error("Delete plant error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete plant",
      message: error.message,
    });
  }
});

// Water a plant (protected route)
router.post("/:id/water", protect, async (req, res) => {
  try {
    const { notes } = req.body;

    const plant = await Plant.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!plant) {
      return res.status(404).json({
        success: false,
        error: "Plant not found",
      });
    }

    await plant.water(notes || "");

    // Update user stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { "stats.careTasksCompleted": 1 },
    });

    res.json({
      success: true,
      data: plant,
      message: "Plant watered successfully",
    });
  } catch (error) {
    console.error("Water plant error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to water plant",
      message: error.message,
    });
  }
});

// Fertilize a plant (protected route)
router.post("/:id/fertilize", protect, async (req, res) => {
  try {
    const { notes } = req.body;

    const plant = await Plant.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!plant) {
      return res.status(404).json({
        success: false,
        error: "Plant not found",
      });
    }

    await plant.fertilize(notes || "");

    // Update user stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { "stats.careTasksCompleted": 1 },
    });

    res.json({
      success: true,
      data: plant,
      message: "Plant fertilized successfully",
    });
  } catch (error) {
    console.error("Fertilize plant error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fertilize plant",
      message: error.message,
    });
  }
});

// Update plant health status (protected route)
router.put("/:id/health", protect, async (req, res) => {
  try {
    const { status, notes } = req.body;

    const plant = await Plant.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!plant) {
      return res.status(404).json({
        success: false,
        error: "Plant not found",
      });
    }

    await plant.updateHealth(status, notes || "");

    // Update user stats
    const user = await User.findById(req.user._id);
    const userPlants = await Plant.find({ userId: req.user._id });
    const healthyPlants = userPlants.filter(
      (p) => p.healthStatus === "healthy"
    ).length;

    await User.findByIdAndUpdate(req.user._id, {
      "stats.healthyPlants": healthyPlants,
    });

    res.json({
      success: true,
      data: plant,
      message: "Plant health updated successfully",
    });
  } catch (error) {
    console.error("Update plant health error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update plant health",
      message: error.message,
    });
  }
});

// Get care tasks for today and overdue (protected route)
router.get("/tasks/today", protect, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get all plants for the user
    const plants = await Plant.find({ userId: req.user._id });

    const tasks = [];

    plants.forEach((plant) => {
      const now = new Date();
      const nextWatering = new Date(plant.nextWatering);
      const nextFertilizing = plant.nextFertilizing
        ? new Date(plant.nextFertilizing)
        : null;

      // Check watering tasks (due today or overdue)
      if (nextWatering < tomorrow) {
        const isOverdue = nextWatering < now;
        const daysOverdue = isOverdue
          ? Math.floor(
              (now.getTime() - nextWatering.getTime()) / (1000 * 60 * 60 * 24)
            )
          : 0;

        tasks.push({
          id: `${plant._id}_watering`,
          type: "watering",
          plantName: plant.name,
          plantId: plant._id,
          dueDate: plant.nextWatering,
          completed: false,
          isOverdue: isOverdue,
          daysOverdue: daysOverdue,
          priority: isOverdue ? "high" : "normal",
        });
      }

      // Check fertilizing tasks (due today or overdue)
      if (nextFertilizing && nextFertilizing < tomorrow) {
        const isOverdue = nextFertilizing < now;
        const daysOverdue = isOverdue
          ? Math.floor(
              (now.getTime() - nextFertilizing.getTime()) /
                (1000 * 60 * 60 * 24)
            )
          : 0;

        tasks.push({
          id: `${plant._id}_fertilizing`,
          type: "fertilizing",
          plantName: plant.name,
          plantId: plant._id,
          dueDate: plant.nextFertilizing,
          completed: false,
          isOverdue: isOverdue,
          daysOverdue: daysOverdue,
          priority: isOverdue ? "high" : "normal",
        });
      }
    });

    // Sort tasks: overdue first, then by due date
    tasks.sort((a, b) => {
      if (a.isOverdue && !b.isOverdue) return -1;
      if (!a.isOverdue && b.isOverdue) return 1;
      if (a.isOverdue && b.isOverdue) {
        return b.daysOverdue - a.daysOverdue; // Most overdue first
      }
      return new Date(a.dueDate) - new Date(b.dueDate);
    });

    res.json({
      success: true,
      data: tasks,
      count: tasks.length,
    });
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch tasks",
      message: error.message,
    });
  }
});

// Get upcoming care tasks
router.get("/tasks/upcoming", protect, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const plants = await Plant.find({ userId: req.user.id });
    const tasks = [];

    plants.forEach((plant) => {
      // Check watering tasks
      const nextWatering = new Date(plant.nextWatering);
      if (nextWatering >= today && nextWatering <= nextWeek) {
        tasks.push({
          id: `${plant._id}_watering`,
          type: "watering",
          plantName: plant.name,
          plantId: plant._id,
          dueDate: plant.nextWatering,
          completed: false,
        });
      }

      // Check fertilizing tasks
      const nextFertilizing = new Date(plant.nextFertilizing);
      if (nextFertilizing >= today && nextFertilizing <= nextWeek) {
        tasks.push({
          id: `${plant._id}_fertilizing`,
          type: "fertilizing",
          plantName: plant.name,
          plantId: plant._id,
          dueDate: plant.nextFertilizing,
          completed: false,
        });
      }
    });

    // Sort by due date
    tasks.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    res.json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    console.error("Error fetching upcoming tasks:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// Complete a care task
router.put("/tasks/:taskId/complete", protect, async (req, res) => {
  try {
    const { taskId } = req.params;

    // Parse task ID to get plant ID and task type
    const [plantId, taskType] = taskId.split("_");

    if (!plantId || !taskType) {
      return res.status(400).json({
        success: false,
        error: "Invalid task ID format",
      });
    }

    const plant = await Plant.findOne({
      _id: plantId,
      userId: req.user._id,
    });

    if (!plant) {
      return res.status(404).json({
        success: false,
        error: "Plant not found",
      });
    }

    // Update plant based on task type
    if (taskType === "watering") {
      plant.lastWatered = new Date();
      plant.nextWatering = new Date(
        Date.now() + plant.wateringFrequency * 24 * 60 * 60 * 1000
      );
    } else if (taskType === "fertilizing") {
      plant.lastFertilized = new Date();
      plant.nextFertilizing = new Date(
        Date.now() + plant.fertilizingFrequency * 24 * 60 * 60 * 1000
      );
    }

    await plant.save();

    // Update user stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { "stats.careTasksCompleted": 1 },
    });

    res.json({
      success: true,
      message: "Task completed successfully",
      data: plant,
    });
  } catch (error) {
    console.error("Complete task error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to complete task",
      message: error.message,
    });
  }
});

module.exports = router;
