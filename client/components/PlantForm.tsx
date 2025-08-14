import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface PlantFormProps {
  onSubmit: (plantData: PlantFormData) => void;
  onCancel: () => void;
  initialData?: Partial<PlantFormData>;
}

export interface PlantFormData {
  name: string;
  species: string;
  location: string;
  wateringFrequency: number;
  fertilizingFrequency: number;
  notes: string;
}

export const PlantForm: React.FC<PlantFormProps> = ({
  onSubmit,
  onCancel,
  initialData = {},
}) => {
  const [formData, setFormData] = useState<PlantFormData>({
    name: initialData.name || "",
    species: initialData.species || "",
    location: initialData.location || "",
    wateringFrequency: initialData.wateringFrequency || 7,
    fertilizingFrequency: initialData.fertilizingFrequency || 30,
    notes: initialData.notes || "",
  });

  const handleSubmit = () => {
    if (formData.name.trim() && formData.species.trim()) {
      onSubmit(formData);
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="p-4">
        <Text className="text-2xl font-bold text-gray-800 mb-6">
          {initialData.name ? "Edit Plant" : "Add New Plant"}
        </Text>

        <View className="space-y-4">
          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Plant Name *
            </Text>
            <TextInput
              className="bg-white p-3 rounded-lg border border-gray-300"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="Enter plant name"
            />
          </View>

          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Species *
            </Text>
            <TextInput
              className="bg-white p-3 rounded-lg border border-gray-300"
              value={formData.species}
              onChangeText={(text) =>
                setFormData({ ...formData, species: text })
              }
              placeholder="Enter species"
            />
          </View>

          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Location
            </Text>
            <TextInput
              className="bg-white p-3 rounded-lg border border-gray-300"
              value={formData.location}
              onChangeText={(text) =>
                setFormData({ ...formData, location: text })
              }
              placeholder="e.g., Living room, Balcony"
            />
          </View>

          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Watering Frequency (days)
            </Text>
            <TextInput
              className="bg-white p-3 rounded-lg border border-gray-300"
              value={formData.wateringFrequency.toString()}
              onChangeText={(text) =>
                setFormData({
                  ...formData,
                  wateringFrequency: parseInt(text) || 0,
                })
              }
              keyboardType="numeric"
              placeholder="7"
            />
          </View>

          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Fertilizing Frequency (days)
            </Text>
            <TextInput
              className="bg-white p-3 rounded-lg border border-gray-300"
              value={formData.fertilizingFrequency.toString()}
              onChangeText={(text) =>
                setFormData({
                  ...formData,
                  fertilizingFrequency: parseInt(text) || 0,
                })
              }
              keyboardType="numeric"
              placeholder="30"
            />
          </View>

          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Notes
            </Text>
            <TextInput
              className="bg-white p-3 rounded-lg border border-gray-300"
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
              placeholder="Any special care instructions..."
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        <View className="flex-row space-x-3 mt-6">
          <TouchableOpacity
            className="flex-1 bg-gray-300 p-3 rounded-lg"
            onPress={onCancel}
          >
            <Text className="text-center font-semibold text-gray-700">
              Cancel
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-1 bg-green-500 p-3 rounded-lg"
            onPress={handleSubmit}
          >
            <Text className="text-center font-semibold text-white">
              {initialData.name ? "Update" : "Add Plant"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};
