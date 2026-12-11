import { getApps, initializeApp } from "firebase/app";
import * as FirebaseAuth from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Firebase web config is a public identifier (security comes from Auth + firestore.rules).
// Override per environment with EXPO_PUBLIC_FIREBASE_* (see apps/mobile/.env.example).
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSyCSfDibpF4tMIvxnTIr4OvBvQ58bNQivwA",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "patientprepsl.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "patientprepsl",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "patientprepsl.firebasestorage.app",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "1047930464794",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:1047930464794:web:aff5ea7f9455da4951ffa3"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

// getReactNativePersistence is only exported from the react-native build of firebase/auth.
const getReactNativePersistence = (FirebaseAuth as any).getReactNativePersistence;

let authInstance: FirebaseAuth.Auth;

try {
  authInstance =
    typeof getReactNativePersistence === "function"
      ? FirebaseAuth.initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })
      : FirebaseAuth.getAuth(app); // web build: browser persistence by default
} catch (error: any) {
  if (error?.code === "auth/already-initialized") {
    authInstance = FirebaseAuth.getAuth(app);
  } else {
    throw error;
  }
}

export const auth = authInstance;
export const db = getFirestore(app);
export const functions = getFunctions(app, "asia-south1");
