# NutriFlow - Diet Recommendation System

A modern, responsive web application for personalized diet recommendations, with a focus on cancer patients' nutritional needs. The app includes user authentication, health metrics tracking, and an admin dashboard.

## Features

- User authentication (login/register)
- Health metrics collection (weight, height, age, etc.)
- BMI calculation and health assessment
- Personalized daily calorie and macronutrient goals
- Meal tracking with visual progress indicators
- Cancer-focused nutrition recommendations
- Admin dashboard for user management
- Responsive design that works on mobile and desktop

## Tech Stack

- React.js
- Firebase Authentication
- Firebase Firestore
- Styled Components
- React Router
- React Circular Progressbar

## Getting Started

### Prerequisites

- Node.js (v14 or later)
- npm or yarn
- Firebase account

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd nutriflow
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Set up Firebase:
   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Email/Password authentication in the Authentication section
   - Create a Firestore database in test mode
   - Update the Firebase configuration in `src/firebase.js` with your project's credentials

4. Start the development server:
   ```bash
   npm start
   # or
   yarn start
   ```
   The app will be available at `http://localhost:3000`

## Project Structure

```
src/
  ├── components/         # Reusable UI components
  ├── contexts/           # React contexts
  ├── pages/              # Page components
  │   ├── Login.js        # Login page
  │   ├── Register.js     # Registration page
  │   ├── Dashboard.js    # User dashboard
  │   └── AdminDashboard.js # Admin dashboard
  ├── App.js             # Main app component with routing
  ├── firebase.js        # Firebase configuration
  └── index.js           # Entry point
```

## Available Scripts

In the project directory, you can run:

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production

## Firebase Security Rules

Make sure to set up appropriate security rules for your Firestore database. Here's a basic example:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /admin/{document=**} {
      allow read, write: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
