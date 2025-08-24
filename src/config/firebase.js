// Firebase App (the core Firebase SDK) is always required
import { initializeApp } from 'firebase/app';
// Import the specific Firebase services you want to use
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyCr8_h_pHYAuDliTG0MwYPBN_2385KYOHU",
  authDomain: "diet-recommendation-syst-973a1.firebaseapp.com",
  projectId: "diet-recommendation-syst-973a1",
  storageBucket: "diet-recommendation-syst-973a1.appspot.com",
  messagingSenderId: "992820578549",
  appId: "1:992820578549:web:4e08afa624b144d0a95dbc",
  measurementId: "G-Y3WF1SF6P8"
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
