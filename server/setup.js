const mongoose = require("mongoose");
const User = require("./src/models/User");
const Plant = require("./src/models/Plant");

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect("mongodb://localhost:27017/gardengenius", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("🌱 MongoDB Connected for setup");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
  }
};

// Create sample data
const createSampleData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Plant.deleteMany({});

    // Create sample user
    const user = await User.create({
      name: "John Gardener",
      email: "john@example.com",
      password: "password123",
    });

    console.log("✅ Sample user created:", user.email);

    // Create sample plants
    const plants = await Plant.create([
      {
        name: "Monstera",
        species: "Monstera deliciosa",
        healthStatus: "healthy",
        location: "Living Room",
        wateringFrequency: 7,
        fertilizingFrequency: 30,
        notes: "Loves bright indirect light",
        userId: user._id,
      },
      {
        name: "Snake Plant",
        species: "Sansevieria trifasciata",
        healthStatus: "needs-care",
        location: "Bedroom",
        wateringFrequency: 14,
        fertilizingFrequency: 60,
        notes: "Very low maintenance",
        userId: user._id,
      },
      {
        name: "Peace Lily",
        species: "Spathiphyllum",
        healthStatus: "sick",
        location: "Kitchen",
        wateringFrequency: 5,
        fertilizingFrequency: 30,
        notes: "Needs more humidity",
        userId: user._id,
      },
    ]);

    console.log("✅ Sample plants created:", plants.length);

    // Update user stats
    const healthyPlants = plants.filter(
      (plant) => plant.healthStatus === "healthy"
    ).length;
    await User.findByIdAndUpdate(user._id, {
      "stats.totalPlants": plants.length,
      "stats.healthyPlants": healthyPlants,
    });

    console.log("✅ User stats updated");

    console.log("\n🎉 Setup completed successfully!");
    console.log("📧 Login credentials:");
    console.log("   Email: john@example.com");
    console.log("   Password: password123");
  } catch (error) {
    console.error("❌ Setup error:", error);
  } finally {
    mongoose.connection.close();
  }
};

// Run setup
const runSetup = async () => {
  await connectDB();
  await createSampleData();
};

runSetup();
