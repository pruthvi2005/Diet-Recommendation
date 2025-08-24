// Firebase App (the core Firebase SDK) is always required
import { initializeApp } from 'firebase/app';
// Import the specific Firebase services you want to use
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSyCr8_h_pHYAuDliTG0MwYPBN_2385KYOHU",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "diet-recommendation-syst-973a1.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "diet-recommendation-syst-973a1",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "diet-recommendation-syst-973a1.appspot.com",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "992820578549",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:992820578549:web:4e08afa624b144d0a95dbc",
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID || "G-Y3WF1SF6P8"
};

// Initialize Firebase
let app;
let auth;
let db;
let analytics;

try {
  // Initialize Firebase
  app = initializeApp(firebaseConfig);
  
  // Initialize services
  auth = getAuth(app);
  db = getFirestore(app);
  
  // Initialize Analytics only in the browser
  if (typeof window !== 'undefined') {
    isSupported().then(supported => {
      if (supported) {
        analytics = getAnalytics(app);
        console.log('Firebase Analytics is supported');
      }
    }).catch(err => {
      console.warn('Analytics initialization failed:', err);
    });
  }
  
  console.log('Firebase initialized successfully');
} catch (error) {
  console.error('Firebase initialization error:', error);
  throw error; // Re-throw to prevent the app from starting with broken Firebase
}

export { app, auth, db, analytics };
