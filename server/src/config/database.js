const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGODB_URI ||
        "mongodb+srv://hawkb1433:hawkb1433@cluster0.ebcacra.mongodb.net",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );

    console.log(`🌱 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
