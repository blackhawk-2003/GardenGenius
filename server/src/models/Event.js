const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
      maxlength: [100, "Event title cannot be more than 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true,
      maxlength: [1000, "Event description cannot be more than 1000 characters"],
    },
    date: {
      type: Date,
      required: [true, "Event date is required"],
    },
    location: {
      type: String,
      required: [true, "Event location is required"],
      trim: true,
    },
    maxAttendees: {
      type: Number,
      required: [true, "Maximum attendees is required"],
      min: [1, "Maximum attendees must be at least 1"],
    },
    attendees: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    imageUrl: {
      type: String,
      default: null,
    },
    category: {
      type: String,
      enum: ["workshop", "meetup", "garden-tour", "plant-swap", "other"],
      default: "other",
    },
    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    isOnline: {
      type: Boolean,
      default: false,
    },
    onlineLink: {
      type: String,
      default: null,
    },
    price: {
      type: Number,
      default: 0,
      min: [0, "Price cannot be negative"],
    },
    status: {
      type: String,
      enum: ["upcoming", "ongoing", "completed", "cancelled"],
      default: "upcoming",
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for attendee count
eventSchema.virtual("attendeeCount").get(function () {
  return this.attendees.length;
});

// Virtual for available spots
eventSchema.virtual("availableSpots").get(function () {
  return Math.max(0, this.maxAttendees - this.attendees.length);
});

// Virtual for is full
eventSchema.virtual("isFull").get(function () {
  return this.attendees.length >= this.maxAttendees;
});

// Ensure virtuals are serialized
eventSchema.set("toJSON", { virtuals: true });
eventSchema.set("toObject", { virtuals: true });

// Add attendee
eventSchema.methods.addAttendee = function (userId) {
  const existingAttendee = this.attendees.find(
    (attendee) => attendee.user.toString() === userId.toString()
  );
  if (!existingAttendee && !this.isFull) {
    this.attendees.push({ user: userId });
    return this.save();
  }
  return Promise.resolve(this);
};

// Remove attendee
eventSchema.methods.removeAttendee = function (userId) {
  this.attendees = this.attendees.filter(
    (attendee) => attendee.user.toString() !== userId.toString()
  );
  return this.save();
};

// Check if user is attending
eventSchema.methods.isUserAttending = function (userId) {
  return this.attendees.some(
    (attendee) => attendee.user.toString() === userId.toString()
  );
};

module.exports = mongoose.model("Event", eventSchema); 