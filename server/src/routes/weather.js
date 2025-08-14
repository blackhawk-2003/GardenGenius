const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const axios = require("axios");

// Get current weather with real API
router.get("/current", protect, async (req, res) => {
  try {
    const { lat, lon, city } = req.query;

    // Use provided coordinates or default to New York
    const latitude = lat || process.env.DEFAULT_LAT || "40.7128";
    const longitude = lon || process.env.DEFAULT_LON || "-74.0060";
    const locationName = city || process.env.DEFAULT_CITY || "New York, NY";

    // Real OpenWeatherMap API call
    const apiKey = "ab952e2450d2ff12dc69a8f17e561f5e";
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`;

    console.log(`Weather API call: ${url}`);

    try {
      const response = await axios.get(url);
      const weatherData = response.data;

      console.log("Weather API response:", weatherData);

      const weather = {
        temperature: Math.round(weatherData.main.temp),
        condition: weatherData.weather[0].main,
        humidity: weatherData.main.humidity,
        location: locationName,
        description: weatherData.weather[0].description,
        feelsLike: Math.round(weatherData.main.feels_like),
        windSpeed: Math.round(weatherData.wind.speed * 3.6), // Convert m/s to km/h
        pressure: weatherData.main.pressure,
        visibility: weatherData.visibility
          ? Math.round(weatherData.visibility / 1000)
          : null, // Convert to km
        sunrise: new Date(weatherData.sys.sunrise * 1000).toLocaleTimeString(),
        sunset: new Date(weatherData.sys.sunset * 1000).toLocaleTimeString(),
        icon: weatherData.weather[0].icon,
        coordinates: {
          lat: weatherData.coord.lat,
          lon: weatherData.coord.lon,
        },
      };

      res.json({
        success: true,
        data: weather,
        timestamp: new Date().toISOString(),
      });
    } catch (weatherApiError) {
      console.error(
        "Weather API error:",
        weatherApiError.response?.data || weatherApiError.message
      );

      // Fallback to mock data if weather API fails
      const fallbackWeather = {
        temperature: 24,
        condition: "Sunny",
        humidity: 65,
        location: locationName,
        description: "clear sky",
        feelsLike: 26,
        windSpeed: 12,
        pressure: 1013,
        visibility: 10,
        sunrise: "06:30:00",
        sunset: "19:30:00",
        icon: "01d",
        coordinates: {
          lat: parseFloat(latitude),
          lon: parseFloat(longitude),
        },
      };

      res.json({
        success: true,
        data: fallbackWeather,
        timestamp: new Date().toISOString(),
        note: "Using fallback data due to API error",
      });
    }
  } catch (error) {
    console.error("Error fetching current weather:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Get weather forecast with real API
router.get("/forecast", protect, async (req, res) => {
  try {
    const { lat, lon, days = 7 } = req.query;

    const latitude = lat || process.env.DEFAULT_LAT || "40.7128";
    const longitude = lon || process.env.DEFAULT_LON || "-74.0060";

    const apiKey = "ab952e2450d2ff12dc69a8f17e561f5e";
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`;

    console.log(`Forecast API call: ${url}`);

    try {
      const response = await axios.get(url);
      const forecastData = response.data;

      // Process forecast data to get daily forecasts
      const dailyForecasts = [];
      const dailyData = {};

      forecastData.list.forEach((item) => {
        const date = new Date(item.dt * 1000).toDateString();

        if (!dailyData[date]) {
          dailyData[date] = {
            date: date,
            temps: [],
            conditions: [],
            humidity: [],
            windSpeed: [],
            icons: [],
          };
        }

        dailyData[date].temps.push(item.main.temp);
        dailyData[date].conditions.push(item.weather[0].main);
        dailyData[date].humidity.push(item.main.humidity);
        dailyData[date].windSpeed.push(item.wind.speed);
        dailyData[date].icons.push(item.weather[0].icon);
      });

      // Convert daily data to forecast objects
      Object.values(dailyData).forEach((day) => {
        const avgTemp = Math.round(
          day.temps.reduce((a, b) => a + b, 0) / day.temps.length
        );
        const mostFrequentCondition = day.conditions
          .sort(
            (a, b) =>
              day.conditions.filter((v) => v === a).length -
              day.conditions.filter((v) => v === b).length
          )
          .pop();
        const avgHumidity = Math.round(
          day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length
        );
        const avgWindSpeed = Math.round(
          (day.windSpeed.reduce((a, b) => a + b, 0) / day.windSpeed.length) *
            3.6
        ); // Convert to km/h
        const mostFrequentIcon = day.icons
          .sort(
            (a, b) =>
              day.icons.filter((v) => v === a).length -
              day.icons.filter((v) => v === b).length
          )
          .pop();

        dailyForecasts.push({
          date: day.date,
          temperature: avgTemp,
          condition: mostFrequentCondition,
          humidity: avgHumidity,
          windSpeed: avgWindSpeed,
          icon: mostFrequentIcon,
          description: mostFrequentCondition.toLowerCase(),
        });
      });

      // Limit to requested number of days
      const limitedForecasts = dailyForecasts.slice(0, parseInt(days));

      res.json({
        success: true,
        data: limitedForecasts,
        location: forecastData.city.name,
        coordinates: {
          lat: forecastData.city.coord.lat,
          lon: forecastData.city.coord.lon,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (weatherApiError) {
      console.error(
        "Forecast API error:",
        weatherApiError.response?.data || weatherApiError.message
      );

      // Fallback forecast data
      const fallbackForecast = [];
      const conditions = ["Sunny", "Cloudy", "Rainy", "Partly Cloudy"];
      const icons = ["01d", "03d", "10d", "02d"];

      for (let i = 0; i < parseInt(days); i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);

        fallbackForecast.push({
          date: date.toDateString(),
          temperature: Math.floor(Math.random() * 20) + 15, // 15-35°C
          condition: conditions[Math.floor(Math.random() * conditions.length)],
          humidity: Math.floor(Math.random() * 30) + 50, // 50-80%
          windSpeed: Math.floor(Math.random() * 20) + 5, // 5-25 km/h
          icon: icons[Math.floor(Math.random() * icons.length)],
          description: "weather forecast",
        });
      }

      res.json({
        success: true,
        data: fallbackForecast,
        location: "Default Location",
        coordinates: {
          lat: parseFloat(latitude),
          lon: parseFloat(longitude),
        },
        timestamp: new Date().toISOString(),
        note: "Using fallback data due to API error",
      });
    }
  } catch (error) {
    console.error("Error fetching weather forecast:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Get weather alerts
router.get("/alerts", protect, async (req, res) => {
  try {
    const { lat, lon } = req.query;

    const latitude = lat || process.env.DEFAULT_LAT || "40.7128";
    const longitude = lon || process.env.DEFAULT_LON || "-74.0060";

    const apiKey = "ab952e2450d2ff12dc69a8f17e561f5e";
    const url = `https://api.openweathermap.org/data/2.5/onecall?lat=${latitude}&lon=${longitude}&exclude=current,minutely,hourly,daily&appid=${apiKey}&units=metric`;

    try {
      const response = await axios.get(url);
      const alertData = response.data;

      if (alertData.alerts && alertData.alerts.length > 0) {
        const alerts = alertData.alerts.map((alert) => ({
          event: alert.event,
          description: alert.description,
          severity: alert.tags[0] || "Moderate",
          start: new Date(alert.start * 1000).toISOString(),
          end: new Date(alert.end * 1000).toISOString(),
          type: alert.tags[0] || "Weather",
        }));

        res.json({
          success: true,
          data: alerts,
          count: alerts.length,
        });
      } else {
        res.json({
          success: true,
          data: [],
          message: "No weather alerts for this location",
        });
      }
    } catch (weatherApiError) {
      console.error(
        "Weather alerts API error:",
        weatherApiError.response?.data || weatherApiError.message
      );

      // Fallback - no alerts
      res.json({
        success: true,
        data: [],
        message: "No weather alerts available",
      });
    }
  } catch (error) {
    console.error("Error fetching weather alerts:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// Get gardening recommendations based on weather
router.get("/recommendations", protect, async (req, res) => {
  try {
    const { lat, lon } = req.query;

    const latitude = lat || process.env.DEFAULT_LAT || "40.7128";
    const longitude = lon || process.env.DEFAULT_LON || "-74.0060";

    const apiKey = "ab952e2450d2ff12dc69a8f17e561f5e";
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`;

    try {
      const response = await axios.get(url);
      const weatherData = response.data;

      const temp = weatherData.main.temp;
      const humidity = weatherData.main.humidity;
      const condition = weatherData.weather[0].main.toLowerCase();

      let recommendations = [];

      // Temperature-based recommendations
      if (temp < 10) {
        recommendations.push({
          type: "temperature",
          title: "Cold Weather Care",
          description:
            "Protect sensitive plants from cold temperatures. Consider bringing potted plants indoors.",
          priority: "high",
        });
      } else if (temp > 30) {
        recommendations.push({
          type: "temperature",
          title: "Hot Weather Care",
          description:
            "Increase watering frequency and provide shade for heat-sensitive plants.",
          priority: "high",
        });
      }

      // Humidity-based recommendations
      if (humidity < 40) {
        recommendations.push({
          type: "humidity",
          title: "Low Humidity",
          description:
            "Consider misting plants or using a humidifier to increase humidity levels.",
          priority: "medium",
        });
      } else if (humidity > 80) {
        recommendations.push({
          type: "humidity",
          title: "High Humidity",
          description:
            "Ensure good air circulation to prevent fungal diseases.",
          priority: "medium",
        });
      }

      // Weather condition-based recommendations
      if (condition.includes("rain")) {
        recommendations.push({
          type: "weather",
          title: "Rainy Weather",
          description:
            "Reduce watering frequency. Check for proper drainage to prevent root rot.",
          priority: "medium",
        });
      } else if (condition.includes("sun")) {
        recommendations.push({
          type: "weather",
          title: "Sunny Weather",
          description:
            "Perfect weather for most plants. Ensure adequate watering for sun-loving plants.",
          priority: "low",
        });
      }

      // Default recommendation if no specific conditions
      if (recommendations.length === 0) {
        recommendations.push({
          type: "general",
          title: "Good Growing Conditions",
          description:
            "Weather conditions are favorable for most plants. Continue regular care routine.",
          priority: "low",
        });
      }

      res.json({
        success: true,
        data: recommendations,
        weather: {
          temperature: temp,
          humidity: humidity,
          condition: condition,
        },
      });
    } catch (weatherApiError) {
      console.error(
        "Weather recommendations API error:",
        weatherApiError.response?.data || weatherApiError.message
      );

      // Fallback recommendations
      const fallbackRecommendations = [
        {
          type: "general",
          title: "General Care",
          description:
            "Continue regular watering and monitoring of your plants.",
          priority: "low",
        },
      ];

      res.json({
        success: true,
        data: fallbackRecommendations,
        note: "Using fallback recommendations due to API error",
      });
    }
  } catch (error) {
    console.error("Error fetching gardening recommendations:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

module.exports = router;
