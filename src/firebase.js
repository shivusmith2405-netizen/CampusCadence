import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDP8CILpIqp3c645ZjQ0U3zifIj-K3oeVI",
  authDomain: "collegeerp-87fa1.firebaseapp.com",
  projectId: "collegeerp-87fa1",
  storageBucket: "collegeerp-87fa1.firebasestorage.app",
  messagingSenderId: "183872741982",
  appId: "1:183872741982:web:07d309f18fff8e192a0acf",
  measurementId: "G-4FBBESH950"
};

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Storage
export const storage = getStorage(app);

// Initialize Analytics safely (supports browser environment & ad-blockers)
export let analytics = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
      console.log("Firebase Analytics initialized successfully");
    }
  }).catch((err) => {
    console.warn("Firebase Analytics not supported in current environment:", err);
  });
}

export default app;
