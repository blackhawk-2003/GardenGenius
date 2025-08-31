const mongoose = require("mongoose");
const Plant = require("../models/Plant");

// MongoDB connection URL - replace with your actual URL
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/garden-genius";

async function migratePlantCategories() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    // Find all plants without a category
    const plants = await Plant.find({ category: { $exists: false } });
    console.log(`Found ${plants.length} plants without categories`);

    // Update each plant
    for (const plant of plants) {
      plant.category = "Indoor"; // Set default category
      await plant.save();
      console.log(`Updated plant: ${plant.name}`);
    }

    console.log("Migration completed successfully");
  } catch (error) {
    console.error("Migration failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

// Run the migration
migratePlantCategories();
