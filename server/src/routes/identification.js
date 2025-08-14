const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const Identification = require("../models/Identification");
const Plant = require("../models/Plant");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const fetch = require("node-fetch");

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, "../../uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "plant-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"));
    }
  },
});

// Upload image for identification
router.post("/upload", protect, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "No image file provided",
      });
    }

    // Create image URL
    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${
      req.file.filename
    }`;

    res.json({
      success: true,
      data: {
        imageUrl: imageUrl,
        filename: req.file.filename,
      },
    });
  } catch (error) {
    console.error("Error uploading image:", error);
    res.status(500).json({
      success: false,
      error: "Failed to upload image",
    });
  }
});

// Get user's identification history
router.get("/history", protect, async (req, res) => {
  try {
    const identifications = await Identification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({
      success: true,
      data: identifications,
    });
  } catch (error) {
    console.error("Error fetching identification history:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch identification history",
    });
  }
});

// Identify plant with real API integration
router.post("/identify", protect, async (req, res) => {
  try {
    const { imageUrl, imageData } = req.body;

    if (!imageUrl && !imageData) {
      return res.status(400).json({
        success: false,
        error: "Image URL or image data is required",
      });
    }

    // Real Plant.id API Integration
    try {
      const plantIdResponse = await identifyWithPlantId(imageUrl);

      // Create identification record with real data
      const identification = new Identification({
        user: req.user._id,
        imageUrl: imageUrl || null,
        plantName: plantIdResponse.plantName,
        scientificName: plantIdResponse.scientificName,
        confidence: plantIdResponse.confidence,
        description: plantIdResponse.description,
        careInstructions: plantIdResponse.careInstructions,
        family: plantIdResponse.family,
        origin: plantIdResponse.origin,
        growthRate: plantIdResponse.growthRate,
        maxHeight: plantIdResponse.maxHeight,
        toxicity: plantIdResponse.toxicity,
      });

      await identification.save();

      res.json({
        success: true,
        data: identification,
      });
    } catch (apiError) {
      console.error("Plant.id API error:", apiError);
      // Fallback to mock data if API fails
      const mockResult = getMockIdentification();

      const identification = new Identification({
        user: req.user._id,
        imageUrl: imageUrl || null,
        plantName: mockResult.plantName,
        scientificName: mockResult.scientificName,
        confidence: mockResult.confidence,
        description: mockResult.description,
        careInstructions: mockResult.careInstructions,
        family: mockResult.family,
        origin: mockResult.origin,
        growthRate: mockResult.growthRate,
        maxHeight: mockResult.maxHeight,
        toxicity: mockResult.toxicity,
      });

      await identification.save();

      res.json({
        success: true,
        data: identification,
        note: "Using fallback data due to API error",
      });
    }
  } catch (error) {
    console.error("Error identifying plant:", error);
    res.status(500).json({
      success: false,
      error: "Failed to identify plant",
    });
  }
});

// Plant.id API integration function
async function identifyWithPlantId(imageUrl) {
  const PLANT_ID_API_KEY = process.env.PLANT_ID_API_KEY;
  console.log("API Key:", PLANT_ID_API_KEY ? "Present" : "Missing");
  console.log("Image URL:", imageUrl);

  if (!PLANT_ID_API_KEY) {
    throw new Error("Plant.id API key not configured");
  }

  // Convert image URL to base64
  let imageData;
  try {
    const imageResponse = await fetch(imageUrl);
    const imageBuffer = await imageResponse.arrayBuffer();
    const base64Image = Buffer.from(imageBuffer).toString("base64");
    imageData = `data:image/jpeg;base64,${base64Image}`;
    console.log("Image converted to base64 successfully");
  } catch (error) {
    console.error("Error converting image to base64:", error);
    throw new Error("Failed to process image");
  }

  const requestBody = {
    images: [imageData],
    similar_images: true,
    classification_level: "all",
    health: "all",
  };

  console.log(
    "Plant.id API Request Body:",
    JSON.stringify(requestBody, null, 2)
  );

  const response = await fetch("https://plant.id/api/v3/identification", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Api-Key": PLANT_ID_API_KEY,
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Plant.id API Error Response:", errorText);
    throw new Error(`Plant.id API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  console.log("Plant.id API Response:", JSON.stringify(data, null, 2));

  if (
    !data.result?.classification?.suggestions ||
    data.result.classification.suggestions.length === 0
  ) {
    throw new Error("No plant suggestions found");
  }

  const bestMatch = data.result.classification.suggestions[0];

  return {
    plantName: bestMatch.name,
    scientificName: bestMatch.name,
    confidence: Math.round(bestMatch.probability * 100),
    description: `Identified as ${bestMatch.name} with ${Math.round(
      bestMatch.probability * 100
    )}% confidence.`,
    careInstructions: {
      watering: "Water when soil feels dry to touch.",
      light: "Provide bright, indirect light.",
      temperature: "Maintain room temperature (65-75°F).",
      humidity: "Average humidity is fine.",
    },
    family: "Unknown",
    origin: "Unknown",
    growthRate: "Medium",
    maxHeight: "Varies by species",
    toxicity: "Check with local plant database for toxicity information.",
  };
}

// Fallback mock data function
function getMockIdentification() {
  const mockResults = [
    {
      plantName: "Monstera Deliciosa",
      scientificName: "Monstera deliciosa",
      confidence: 95,
      description:
        "A popular tropical plant known for its distinctive leaves with natural holes and splits. Native to Central America, this plant is a favorite among houseplant enthusiasts.",
      careInstructions: {
        watering:
          "Water when top 2-3 inches of soil is dry. Keep soil consistently moist but not soggy. Reduce watering in winter.",
        light:
          "Bright, indirect light. Avoid direct sunlight which can scorch the leaves. Can tolerate medium light.",
        temperature:
          "Prefers temperatures between 65-85°F (18-29°C). Avoid cold drafts.",
        humidity:
          "High humidity preferred (60-80%). Mist leaves regularly or use a humidifier.",
      },
      family: "Araceae",
      origin: "Central America",
      growthRate: "Medium",
      maxHeight: "10-15 feet",
      toxicity: "Toxic to pets if ingested",
    },
    {
      plantName: "Snake Plant",
      scientificName: "Sansevieria trifasciata",
      confidence: 88,
      description:
        "A hardy, low-maintenance plant with tall, sword-like leaves. Perfect for beginners and known for its air-purifying qualities.",
      careInstructions: {
        watering:
          "Water sparingly. Allow soil to dry completely between waterings. Overwatering is the main cause of problems.",
        light:
          "Low to bright indirect light. Tolerates low light conditions. Avoid direct sun.",
        temperature:
          "Prefers temperatures between 60-85°F (15-29°C). Tolerates cooler temps.",
        humidity: "Low humidity is fine. No special humidity requirements.",
      },
      family: "Asparagaceae",
      origin: "West Africa",
      growthRate: "Slow",
      maxHeight: "2-4 feet",
      toxicity: "Mildly toxic to pets",
    },
    {
      plantName: "Peace Lily",
      scientificName: "Spathiphyllum",
      confidence: 82,
      description:
        "A beautiful flowering plant with glossy leaves and white flowers. Excellent for improving indoor air quality.",
      careInstructions: {
        watering:
          "Keep soil consistently moist but not waterlogged. Water when top inch feels dry.",
        light:
          "Medium to low indirect light. Avoid direct sunlight. Can bloom in low light.",
        temperature:
          "Prefers temperatures between 65-80°F (18-27°C). Avoid cold drafts.",
        humidity:
          "High humidity preferred. Mist leaves regularly or place on pebble tray.",
      },
      family: "Araceae",
      origin: "Tropical Americas",
      growthRate: "Medium",
      maxHeight: "3-6 feet",
      toxicity: "Toxic to pets if ingested",
    },
    {
      plantName: "Pothos",
      scientificName: "Epipremnum aureum",
      confidence: 91,
      description:
        "A versatile trailing plant with heart-shaped leaves. One of the easiest plants to care for and propagate.",
      careInstructions: {
        watering:
          "Water when top 2-3 inches of soil is dry. Allow soil to dry between waterings.",
        light:
          "Low to bright indirect light. Tolerates low light but grows faster in bright light.",
        temperature:
          "Prefers temperatures between 65-85°F (18-29°C). Avoid cold drafts.",
        humidity: "Average humidity is fine. Can tolerate low humidity.",
      },
      family: "Araceae",
      origin: "French Polynesia",
      growthRate: "Fast",
      maxHeight: "Trailing up to 10 feet",
      toxicity: "Toxic to pets if ingested",
    },
    {
      plantName: "ZZ Plant",
      scientificName: "Zamioculcas zamiifolia",
      confidence: 87,
      description:
        "A low-maintenance plant with glossy, dark green leaves. Perfect for busy people or low-light spaces.",
      careInstructions: {
        watering:
          "Water sparingly. Allow soil to dry completely between waterings. Drought tolerant.",
        light:
          "Low to bright indirect light. Tolerates very low light conditions.",
        temperature:
          "Prefers temperatures between 65-75°F (18-24°C). Avoid cold drafts.",
        humidity: "Low humidity is fine. No special humidity requirements.",
      },
      family: "Araceae",
      origin: "Eastern Africa",
      growthRate: "Slow",
      maxHeight: "2-3 feet",
      toxicity: "Toxic to pets if ingested",
    },
  ];

  // Select a random result for simulation
  return mockResults[Math.floor(Math.random() * mockResults.length)];
}

// Save identified plant to user's garden
router.post("/save", protect, async (req, res) => {
  try {
    console.log("Save identification request body:", req.body);
    const { identificationId, plantData } = req.body;

    if (!identificationId) {
      return res.status(400).json({
        success: false,
        error: "Identification ID is required",
      });
    }

    const identification = await Identification.findById(identificationId);
    if (!identification) {
      console.log("Identification not found for ID:", identificationId);
      return res.status(404).json({
        success: false,
        error: "Identification not found",
      });
    }

    if (identification.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: "Not authorized to save this identification",
      });
    }

    // Create a new plant in the user's garden based on the identification
    const newPlant = new Plant({
      name: identification.plantName,
      species: identification.scientificName,
      healthStatus: "healthy",
      location: plantData?.location || "Garden",
      wateringFrequency: 7, // Default to weekly watering
      fertilizingFrequency: 30, // Default to monthly fertilizing
      notes: `Identified as ${identification.plantName} (${
        identification.scientificName
      }) with ${identification.confidence}% confidence. ${
        identification.description || ""
      }`,
      imageUrl: identification.imageUrl,
      lastWatered: new Date(),
      nextWatering: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      lastFertilized: null,
      nextFertilizing: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      userId: req.user._id,
    });

    // Add initial care history entry
    newPlant.careHistory.push({
      type: "other",
      date: new Date(),
      notes: `Plant added to garden from identification (${identification.confidence}% confidence)`,
    });

    // Add initial health history entry
    newPlant.healthHistory.push({
      status: "healthy",
      date: new Date(),
      notes: "Plant added to garden",
    });

    await newPlant.save();

    console.log(
      "Successfully created plant from identification:",
      newPlant._id
    );
    res.json({
      success: true,
      message: "Plant saved to garden successfully",
      data: {
        plantId: newPlant._id,
        plantName: newPlant.name,
      },
    });
  } catch (error) {
    console.error("Error saving plant:", error);
    res.status(500).json({
      success: false,
      error: "Failed to save plant",
    });
  }
});

module.exports = router;
