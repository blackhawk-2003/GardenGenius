# 🌱 GardenGenius - AI-Powered Smart Gardening App

A comprehensive React Native application that combines AI, IoT, and community features to help users grow perfect plants.

## 🚀 Project Overview

GardenGenius is a full-stack mobile application that helps users:

- **Identify plants** using AI-powered image recognition
- **Track plant care** with smart scheduling and reminders
- **Monitor plant health** through detailed statistics
- **Connect with gardeners** through community features
- **Manage tasks** with an intuitive task management system

## 📱 Features

### Core Features ✅

- [x] **Modern UI/UX** - Beautiful, consistent design across all screens
- [x] **Dark Mode Support** - Full dark mode implementation with smooth transitions
- [x] **Bottom Tab Navigation** - 6 main sections (Home, Garden, Identify, Community, Stats, Profile)
- [x] **Plant Management** - Add, edit, delete, and track plants with categories
- [x] **Care Scheduling** - Smart watering and fertilizing reminders
- [x] **Weather Integration** - Local weather data and alerts
- [x] **User Authentication** - Secure login, registration, and profile management
- [x] **Community Features** - Posts, events, and social interaction
- [x] **Task Management** - Custom tasks with priorities and categories
- [x] **Statistics** - Comprehensive plant and care statistics
- [x] **Plant Categories** - Organize plants by type (Indoor, Outdoor, Succulent, etc.)
- [x] **Plant Identification** - AI-powered plant recognition
- [x] **Push Notifications** - Care reminders and weather alerts

### Upcoming Features 🚀

- [ ] **Disease Detection** - AI-powered health monitoring
- [ ] **Smart Recommendations** - Personalized care advice
- [ ] **Sensor Integration** - IoT device support for monitoring
- [ ] **Expert Consultation** - Professional gardening advice
- [ ] **Marketplace** - Plant and equipment exchange

## 🛠 Tech Stack

### Frontend (React Native + Expo)

- **Framework**: React Native with Expo Router
- **Styling**: NativeWind (Tailwind CSS)
- **State Management**: Zustand
- **Navigation**: Expo Router (file-based)
- **Storage**: AsyncStorage
- **UI Components**: Custom components with consistent design
- **Icons**: Ionicons
- **Image Handling**: Expo ImagePicker
- **Notifications**: Expo Notifications

### Backend (Node.js + Express)

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **File Storage**: Cloudinary
- **API Integration**: Plant.id API
- **Weather Data**: OpenWeatherMap API

## 🎨 UI/UX Features

- **Consistent Design Language**

  - Unified card design across all screens
  - Consistent spacing and typography
  - Smooth animations and transitions
  - Proper dark mode implementation

- **Modern Components**

  - Beautiful action buttons
  - Informative stats cards
  - Interactive task lists
  - Responsive forms
  - Smart empty states

- **User Experience**
  - Intuitive navigation
  - Clear visual hierarchy
  - Helpful feedback messages
  - Smooth transitions
  - Proper error handling

## 📁 Project Structure

```
GardenGenius/
├── client/                 # React Native App
│   ├── app/               # Expo Router screens
│   │   ├── (tabs)/       # Tab-based screens
│   │   │   ├── index.tsx    # Home screen
│   │   │   ├── garden.tsx   # Garden management
│   │   │   ├── identify.tsx # Plant identification
│   │   │   ├── community.tsx# Social features
│   │   │   ├── stats.tsx    # Statistics
│   │   │   └── profile.tsx  # User profile
│   │   └── _layout.tsx   # Navigation layout
│   ├── components/        # Reusable components
│   ├── services/         # API services
│   ├── stores/           # State management
│   └── assets/           # Images and fonts
├── server/               # Backend API
│   ├── src/
│   │   ├── routes/      # API routes
│   │   ├── models/      # Database models
│   │   ├── middleware/  # Custom middleware
│   │   └── services/    # Business logic
│   └── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- MongoDB (local or Atlas)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd GardenGenius
   ```

2. **Install dependencies**

   ```bash
   # Install client dependencies
   cd client
   npm install

   # Install server dependencies
   cd ../server
   npm install
   ```

3. **Environment Setup**

   Create `.env` files in both client and server directories with necessary environment variables.

4. **Start Development Servers**

   ```bash
   # Terminal 1 - Start backend
   cd server
   npm run dev

   # Terminal 2 - Start frontend
   cd client
   npm start
   ```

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
- **TailwindCSS** - For the utility-first CSS framework
- **MongoDB Team** - For the powerful database solution
- **Plant.id** - For plant identification API
- **OpenWeatherMap** - For weather data API

---

**🌱 Happy Gardening!** 🌱
