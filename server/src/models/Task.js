const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    category: {
      type: String,
      enum: [
        "watering",
        "fertilizing",
        "pruning",
        "repotting",
        "pest-control",
        "harvesting",
        "planting",
        "maintenance",
        "other",
      ],
      required: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed", "cancelled"],
      default: "pending",
    },
    dueDate: {
      type: Date,
      required: true,
    },
    completedDate: {
      type: Date,
      default: null,
    },
    recurring: {
      type: {
        type: String,
        enum: ["none", "daily", "weekly", "monthly", "yearly"],
        default: "none",
      },
      interval: {
        type: Number,
        default: 1,
      },
      endDate: {
        type: Date,
        default: null,
      },
    },
    plantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plant",
      default: null,
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    tags: [{
      type: String,
      trim: true,
    }],
    attachments: [{
      type: String, // URLs to images/files
    }],
    estimatedDuration: {
      type: Number, // in minutes
      default: 30,
    },
    actualDuration: {
      type: Number, // in minutes
      default: null,
    },
    reminder: {
      enabled: {
        type: Boolean,
        default: true,
      },
      time: {
        type: Date,
        default: function() {
          // Default reminder 1 hour before due date
          const reminderTime = new Date(this.dueDate);
          reminderTime.setHours(reminderTime.getHours() - 1);
          return reminderTime;
        },
      },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
taskSchema.index({ userId: 1, dueDate: 1 });
taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, category: 1 });
taskSchema.index({ dueDate: 1, status: "pending" });

// Virtual for checking if task is overdue
taskSchema.virtual("isOverdue").get(function() {
  if (this.status === "completed" || this.status === "cancelled") {
    return false;
  }
  return new Date() > this.dueDate;
});

// Virtual for days overdue
taskSchema.virtual("daysOverdue").get(function() {
  if (this.status === "completed" || this.status === "cancelled" || !this.isOverdue) {
    return 0;
  }
  const now = new Date();
  const due = new Date(this.dueDate);
  return Math.floor((now - due) / (1000 * 60 * 60 * 24));
});

// Virtual for priority score (for sorting)
taskSchema.virtual("priorityScore").get(function() {
  const priorityScores = { urgent: 4, high: 3, medium: 2, low: 1 };
  return priorityScores[this.priority] || 2;
});

// Method to mark task as completed
taskSchema.methods.complete = function(notes = "", actualDuration = null) {
  this.status = "completed";
  this.completedDate = new Date();
  if (notes) this.notes += `\nCompleted: ${notes}`;
  if (actualDuration) this.actualDuration = actualDuration;
  return this.save();
};

// Method to create next recurring task
taskSchema.methods.createNextRecurring = function() {
  if (this.recurring.type === "none" || !this.recurring.endDate) {
    return null;
  }

  const nextDueDate = new Date(this.dueDate);
  const interval = this.recurring.interval || 1;

  switch (this.recurring.type) {
    case "daily":
      nextDueDate.setDate(nextDueDate.getDate() + interval);
      break;
    case "weekly":
      nextDueDate.setDate(nextDueDate.getDate() + (interval * 7));
      break;
    case "monthly":
      nextDueDate.setMonth(nextDueDate.getMonth() + interval);
      break;
    case "yearly":
      nextDueDate.setFullYear(nextDueDate.getFullYear() + interval);
      break;
  }

  // Check if next task would be after end date
  if (nextDueDate > this.recurring.endDate) {
    return null;
  }

  // Create new task
  const nextTask = new this.constructor({
    userId: this.userId,
    title: this.title,
    description: this.description,
    category: this.category,
    priority: this.priority,
    dueDate: nextDueDate,
    recurring: this.recurring,
    plantId: this.plantId,
    location: this.location,
    tags: this.tags,
    estimatedDuration: this.estimatedDuration,
    reminder: this.reminder,
  });

  return nextTask.save();
};

// Static method to get overdue tasks
taskSchema.statics.getOverdueTasks = function(userId) {
  return this.find({
    userId,
    status: { $in: ["pending", "in-progress"] },
    dueDate: { $lt: new Date() },
  }).sort({ dueDate: 1 });
};

// Static method to get today's tasks
taskSchema.statics.getTodayTasks = function(userId) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return this.find({
    userId,
    status: { $in: ["pending", "in-progress"] },
    dueDate: { $gte: today, $lt: tomorrow },
  }).sort({ priorityScore: -1, dueDate: 1 });
};

// Static method to get upcoming tasks
taskSchema.statics.getUpcomingTasks = function(userId, days = 7) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endDate = new Date(today);
  endDate.setDate(endDate.getDate() + days);

  return this.find({
    userId,
    status: { $in: ["pending", "in-progress"] },
    dueDate: { $gte: today, $lte: endDate },
  }).sort({ dueDate: 1 });
};

// Pre-save middleware to handle recurring tasks
taskSchema.pre("save", function(next) {
  if (this.isModified("status") && this.status === "completed" && this.recurring.type !== "none") {
    // Create next recurring task after saving
    this.createNextRecurring().catch(err => console.error("Error creating recurring task:", err));
  }
  next();
});

module.exports = mongoose.model("Task", taskSchema); 