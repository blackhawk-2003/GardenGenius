const mongoose = require("mongoose");

const identificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    imageUrl: {
      type: String,
      required: false,
    },
    plantName: {
      type: String,
      required: true,
    },
    scientificName: {
      type: String,
      required: true,
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    description: {
      type: String,
      required: true,
    },
    careInstructions: {
      watering: {
        type: String,
        required: true,
      },
      light: {
        type: String,
        required: true,
      },
      temperature: {
        type: String,
        required: true,
      },
      humidity: {
        type: String,
        required: true,
      },
    },
    family: {
      type: String,
      required: false,
    },
    origin: {
      type: String,
      required: false,
    },
    growthRate: {
      type: String,
      required: false,
    },
    maxHeight: {
      type: String,
      required: false,
    },
    toxicity: {
      type: String,
      required: false,
    },
    savedToGarden: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Identification", identificationSchema);
