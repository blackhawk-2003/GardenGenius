const mongoose = require("mongoose");

const plantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Plant name is required"],
      trim: true,
      maxlength: [100, "Plant name cannot be more than 100 characters"],
    },
    species: {
      type: String,
      required: [true, "Species is required"],
      trim: true,
    },
    healthStatus: {
      type: String,
      enum: ["healthy", "needs-care", "sick"],
      default: "healthy",
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
    wateringFrequency: {
      type: Number,
      required: true,
      min: [1, "Watering frequency must be at least 1 day"],
      default: 7,
    },
    fertilizingFrequency: {
      type: Number,
      required: true,
      min: [1, "Fertilizing frequency must be at least 1 day"],
      default: 30,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, "Notes cannot be more than 500 characters"],
      default: "",
    },
    imageUrl: {
      type: String,
      default: null,
    },
    category: {
      type: String,
      enum: ["Indoor", "Outdoor", "Succulent", "Herb", "Flower", "Tree", "Other"],
      required: true,
      default: "Indoor"
    },
    lastWatered: {
      type: Date,
      default: Date.now,
    },
    nextWatering: {
      type: Date,
      required: true,
    },
    lastFertilized: {
      type: Date,
      default: null,
    },
    nextFertilizing: {
      type: Date,
      default: null,
    },
    careHistory: [
      {
        type: {
          type: String,
          enum: ["watering", "fertilizing", "pruning", "repotting", "other"],
          required: true,
        },
        date: {
          type: Date,
          default: Date.now,
        },
        notes: String,
      },
    ],
    healthHistory: [
      {
        status: {
          type: String,
          enum: ["healthy", "needs-care", "sick"],
          required: true,
        },
        date: {
          type: Date,
          default: Date.now,
        },
        notes: String,
      },
    ],
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate next watering date
plantSchema.methods.calculateNextWatering = function () {
  this.nextWatering = new Date(
    Date.now() + this.wateringFrequency * 24 * 60 * 60 * 1000
  );
  return this.nextWatering;
};

// Calculate next fertilizing date
plantSchema.methods.calculateNextFertilizing = function () {
  this.nextFertilizing = new Date(
    Date.now() + this.fertilizingFrequency * 24 * 60 * 60 * 1000
  );
  return this.nextFertilizing;
};

// Water the plant
plantSchema.methods.water = function (notes = "") {
  this.lastWatered = new Date();
  this.calculateNextWatering();
  this.careHistory.push({
    type: "watering",
    date: new Date(),
    notes,
  });
  return this.save();
};

// Fertilize the plant
plantSchema.methods.fertilize = function (notes = "") {
  this.lastFertilized = new Date();
  this.calculateNextFertilizing();
  this.careHistory.push({
    type: "fertilizing",
    date: new Date(),
    notes,
  });
  return this.save();
};

// Update health status
plantSchema.methods.updateHealth = function (status, notes = "") {
  this.healthStatus = status;
  this.healthHistory.push({
    status,
    date: new Date(),
    notes,
  });
  return this.save();
};

module.exports = mongoose.model("Plant", plantSchema);
