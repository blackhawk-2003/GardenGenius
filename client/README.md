# 🌱 GardenGenius Client

The React Native frontend for GardenGenius, built with Expo and modern development practices.

## 🚀 Features

- **Modern UI/UX**: Beautiful, consistent design across all screens
- **Dark Mode**: Full theme support with smooth transitions
- **File-based Routing**: Using Expo Router for intuitive navigation
- **State Management**: Zustand for efficient state handling
- **Type Safety**: Full TypeScript implementation
- **Responsive Design**: Works across different screen sizes
- **Offline Support**: Local data persistence
- **Push Notifications**: Care reminders and alerts

## 🛠 Tech Stack

- **Framework**: React Native with Expo
- **Navigation**: Expo Router
- **Styling**: NativeWind (TailwindCSS)
- **State**: Zustand + AsyncStorage
- **Icons**: Ionicons
- **Forms**: Custom form handling
- **Images**: Expo ImagePicker
- **Notifications**: Expo Notifications

## 📁 Project Structure

```
src/
├── app/                    # Screens (Expo Router)
│   ├── (tabs)/            # Tab-based screens
│   │   ├── index.tsx      # Home screen
│   │   ├── garden.tsx     # Garden management
│   │   ├── identify.tsx   # Plant identification
│   │   ├── community.tsx  # Social features
│   │   ├── stats.tsx      # Statistics
│   │   └── profile.tsx    # User profile
│   └── _layout.tsx        # Navigation layout
├── components/            # Reusable components
│   ├── AddPlantModal.tsx  # Plant creation modal
│   ├── CareSchedule.tsx   # Task management
│   ├── PlantCard.tsx      # Plant display card
│   ├── StatsOverview.tsx  # Statistics component
│   └── WeatherWidget.tsx  # Weather display
├── services/             # API and utility services
├── stores/              # State management
└── assets/             # Static assets
```

## 🚀 Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment Setup**

   Create a `.env` file with required variables:

   ```env
   API_URL=your_backend_url
   WEATHER_API_KEY=your_weather_api_key
   PLANT_ID_API_KEY=your_plant_id_api_key
   ```

3. **Start Development Server**

   ```bash
   # Start Expo development server
   npm start

   # Run on iOS
   npm run ios

   # Run on Android
   npm run android
   ```

## 📱 Screen Overview

### Home Screen

- Quick actions for common tasks
- Weather information
- Care schedule
- Recent plants
- Statistics overview

### Garden Screen

- Plant list with filtering
- Plant categories
- Health status tracking
- Care history

### Identify Screen

- Plant identification
- Photo capture/selection
- Identification history
- Save to garden option

### Community Screen

- User posts
- Community events
- Social interactions
- Content sharing

### Stats Screen

- Plant statistics
- Care history
- Success metrics
- Progress tracking

### Profile Screen

- User information
- Settings management
- Theme switching
- Notification preferences

## 🎨 Design System

### Colors

- Primary: Green (#22c55e)
- Success: Green (#22c55e)
- Warning: Orange (#f97316)
- Error: Red (#ef4444)
- Surface colors for dark/light modes

### Typography

- Font sizes: xs to 2xl
- Font weights: normal to bold
- Consistent line heights

### Spacing

- Consistent padding/margin scale
- Card-based layouts
- Proper component spacing

### Components

- Rounded corners (2xl for cards)
- Consistent shadows
- Proper border usage
- Icon integration

## 🔧 Development

### Code Style

- ESLint configuration
- Prettier formatting
- TypeScript strict mode
- Component organization

### Testing

- Jest setup
- Component testing
- Integration testing
- E2E testing (planned)

### Performance

- Image optimization
- Lazy loading
- Memory management
- Cache handling

## 📚 Documentation

For more detailed documentation:

- [Component Documentation](./docs/components.md)
- [API Integration](./docs/api.md)
- [State Management](./docs/state.md)
- [Testing Guide](./docs/testing.md)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

---

**🌱 Happy Coding!** 🌱
