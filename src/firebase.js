// Import Firebase SDK
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your Firebase config (replace with your Firebase project settings!)
const firebaseConfig = {
  apiKey: "AIzaSyCiDo_soNf1g-mULvWqD0NPforyMASyVj4",
  authDomain: "progress-tracker-fdbb1.firebaseapp.com",
  projectId: "progress-tracker-fdbb1",
  storageBucket: "progress-tracker-fdbb1.firebasestorage.app",
  messagingSenderId: "74189924113",
  appId: "1:74189924113:web:49ea8f1b6dec7cdfb64eb0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);
