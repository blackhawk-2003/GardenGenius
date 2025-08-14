import * as Location from "expo-location";

class LocationService {
  constructor() {
    this.location = null;
    this.permissionStatus = null;
  }

  // Request location permissions
  async requestPermissions() {
    try {
      console.log("LocationService: Requesting location permissions...");

      const { status } = await Location.requestForegroundPermissionsAsync();
      this.permissionStatus = status;

      console.log("LocationService: Permission status:", status);

      if (status !== "granted") {
        throw new Error("Location permission denied");
      }

      return status === "granted";
    } catch (error) {
      console.error("LocationService: Permission request failed:", error);
      throw error;
    }
  }

  // Check if location permissions are granted
  async checkPermissions() {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      this.permissionStatus = status;
      return status === "granted";
    } catch (error) {
      console.error("LocationService: Permission check failed:", error);
      return false;
    }
  }

  // Get current location
  async getCurrentLocation() {
    try {
      console.log("LocationService: Getting current location...");

      // Check permissions first
      const hasPermission = await this.checkPermissions();
      if (!hasPermission) {
        const granted = await this.requestPermissions();
        if (!granted) {
          throw new Error("Location permission required");
        }
      }

      // Get current position
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 5000,
        distanceInterval: 10,
      });

      this.location = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: location.timestamp,
      };

      console.log("LocationService: Location obtained:", this.location);
      return this.location;
    } catch (error) {
      console.error("LocationService: Get location failed:", error);
      throw error;
    }
  }

  // Get location with fallback to default
  async getLocationWithFallback() {
    try {
      const location = await this.getCurrentLocation();
      return location;
    } catch (error) {
      console.log("LocationService: Using fallback location");
      // Return default location (New York) if location access fails
      return {
        latitude: 40.7128,
        longitude: -74.006,
        accuracy: null,
        timestamp: Date.now(),
        isFallback: true,
      };
    }
  }

  // Get location name from coordinates (reverse geocoding)
  async getLocationName(latitude, longitude) {
    try {
      console.log(
        "LocationService: Getting location name for:",
        latitude,
        longitude
      );

      const reverseGeocode = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      console.log("LocationService: Reverse geocode result:", reverseGeocode);

      if (reverseGeocode.length > 0) {
        const location = reverseGeocode[0];

        // Build location name with priority: city > subregion > region
        let locationName = "";

        if (location.city) {
          locationName = location.city;
        } else if (location.subregion) {
          locationName = location.subregion;
        } else if (location.region) {
          locationName = location.region;
        }

        // Add country if available
        if (location.country && locationName) {
          locationName += `, ${location.country}`;
        } else if (location.country) {
          locationName = location.country;
        }

        // If we still don't have a name, use coordinates
        if (!locationName) {
          locationName = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
        }

        console.log("LocationService: Resolved location name:", locationName);
        return locationName;
      }

      // Fallback to coordinates if no geocoding result
      const fallbackName = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
      console.log(
        "LocationService: Using fallback location name:",
        fallbackName
      );
      return fallbackName;
    } catch (error) {
      console.error("LocationService: Reverse geocoding failed:", error);

      // Fallback to coordinates
      const fallbackName = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
      console.log(
        "LocationService: Using fallback location name after error:",
        fallbackName
      );
      return fallbackName;
    }
  }

  // Get cached location if available
  getCachedLocation() {
    return this.location;
  }

  // Clear cached location
  clearCachedLocation() {
    this.location = null;
  }
}

export default new LocationService();
