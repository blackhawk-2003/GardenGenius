# 🌱 GardenGenius - AI-Powered Smart Gardening App

A comprehensive React Native application that combines AI, IoT, and community features to help users grow perfect plants.

## 🚀 Project Overview

GardenGenius is a full-stack mobile application that helps users:

- **Identify plants** using AI-powered image recognition
- **Track plant care** with smart scheduling and reminders
- **Monitor plant health** through IoT sensors and analytics
- **Connect with gardeners** through community features
- **Get expert advice** from gardening professionals

## 📱 Features

### Phase 1: Foundation & Core Features ✅

- [x] **Bottom Tab Navigation** - 5 main sections (Home, Garden, Identify, Community, Profile)
- [x] **Plant Management** - Add, edit, delete, and track plants
- [x] **Care Scheduling** - Automated watering and care reminders
- [x] **Weather Integration** - Local weather data and recommendations
- [x] **User Authentication** - Login, registration, and profile management
- [x] **Community Features** - Posts, likes, comments, and social interaction

### Phase 2: AI & Computer Vision (Coming Soon)

- [ ] **Plant Identification** - TensorFlow.js integration for plant recognition
- [ ] **Disease Detection** - AI-powered health monitoring
- [ ] **Smart Recommendations** - Personalized care advice
- [ ] **Image Processing** - Photo enhancement and analysis

### Phase 3: IoT & Smart Monitoring (Coming Soon)

- [ ] **Sensor Integration** - Soil moisture, temperature, humidity monitoring
- [ ] **Smart Irrigation** - Automated watering systems
- [ ] **Real-time Monitoring** - Live data visualization
- [ ] **Environmental Alerts** - Weather and pest warnings

### Phase 4: Advanced Features (Coming Soon)

- [ ] **AR Garden Design** - Virtual garden planning
- [ ] **Advanced Analytics** - Performance metrics and insights
- [ ] **Expert Consultation** - Professional gardening advice
- [ ] **Marketplace** - Plant and equipment exchange

## 🛠 Tech Stack

### Frontend (React Native + Expo)

- **Framework**: React Native with Expo Router
- **Styling**: NativeWind (Tailwind CSS)
- **Icons**: Expo Vector Icons
- **Navigation**: Expo Router with bottom tabs
- **State Management**: React Context + AsyncStorage

### Backend (Node.js + Express)

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (planned)
- **Authentication**: JWT
- **File Storage**: Cloudinary (planned)
- **Real-time**: Socket.io

### AI/ML Integration (Planned)

- **Plant Recognition**: TensorFlow.js
- **Image Processing**: OpenCV.js
- **Recommendations**: Custom ML models

### IoT & Hardware (Planned)

- **Communication**: MQTT protocol
- **Sensors**: Bluetooth LE integration
- **Automation**: Smart home integration

## 📁 Project Structure

```
GardenGenius/
├── client/                 # React Native App
│   ├── app/               # Expo Router screens
│   │   ├── index.tsx      # Home screen
│   │   ├── garden.tsx     # Garden management
│   │   ├── identify.tsx   # Plant identification
│   │   ├── community.tsx  # Social features
│   │   ├── profile.tsx    # User profile
│   │   └── _layout.tsx    # Navigation layout
│   ├── components/        # Reusable components
│   │   ├── PlantCard.tsx
│   │   ├── WeatherWidget.tsx
│   │   ├── CareSchedule.tsx
│   │   ├── PlantForm.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── EmptyState.tsx
│   └── package.json
├── server/                # Backend API
│   ├── src/
│   │   ├── routes/        # API routes
│   │   │   ├── auth.js    # Authentication
│   │   │   ├── plants.js  # Plant management
│   │   │   ├── users.js   # User management
│   │   │   ├── community.js # Social features
│   │   │   └── weather.js # Weather data
│   │   └── index.js       # Server entry point
│   └── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- React Native development environment

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd GardenGenius
   ```

2. **Install client dependencies**

   ```bash
   cd client
   npm install
   ```

3. **Install server dependencies**

   ```bash
   cd ../server
   npm install
   ```

4. **Start the development server**

   ```bash
   # Terminal 1 - Start backend
   cd server
   npm run dev

   # Terminal 2 - Start frontend
   cd client
   npm start
   ```

5. **Run on device/simulator**

   ```bash
   # For iOS
   npm run ios

   # For Android
   npm run android

   # For web
   npm run web
   ```

## 📊 API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Plants

- `GET /api/plants` - Get user's plants
- `POST /api/plants` - Create new plant
- `GET /api/plants/:id` - Get specific plant
- `PUT /api/plants/:id` - Update plant
- `DELETE /api/plants/:id` - Delete plant
- `POST /api/plants/:id/water` - Water plant

### Community

- `GET /api/community/posts` - Get community posts
- `POST /api/community/posts` - Create new post
- `POST /api/community/posts/:id/like` - Like a post
- `GET /api/community/experts` - Get gardening experts
- `GET /api/community/events` - Get local events

### Weather

- `GET /api/weather/current` - Get current weather
- `GET /api/weather/forecast` - Get weather forecast
- `GET /api/weather/alerts` - Get weather alerts
- `GET /api/weather/recommendations` - Get gardening recommendations

## 🎨 UI/UX Features

- **Modern Design**: Clean, intuitive interface with NativeWind styling
- **Responsive Layout**: Optimized for various screen sizes
- **Accessibility**: Screen reader support and keyboard navigation
- **Dark Mode**: Theme switching capability
- **Animations**: Smooth transitions and micro-interactions

## 🔧 Development

### Code Style

- **TypeScript**: Type-safe development
- **ESLint**: Code linting and formatting
- **Prettier**: Code formatting
- **Conventional Commits**: Standardized commit messages

### Testing

- **Unit Tests**: Jest for component testing
- **Integration Tests**: API endpoint testing
- **E2E Tests**: End-to-end testing (planned)

### Deployment

- **Frontend**: Expo Application Services (EAS)
- **Backend**: Heroku, AWS, or Vercel
- **Database**: MongoDB Atlas
- **File Storage**: AWS S3 or Cloudinary

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Expo Team** - For the amazing React Native framework
- **Tailwind CSS** - For the utility-first CSS framework
- **Ionicons** - For the beautiful icon set
- **Plant Community** - For inspiration and feedback

## 📞 Support

- **Email**: support@gardengenius.app
- **Discord**: [GardenGenius Community](https://discord.gg/gardengenius)
- **Documentation**: [docs.gardengenius.app](https://docs.gardengenius.app)

---

**🌱 Happy Gardening!** 🌱
