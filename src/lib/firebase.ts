import AsyncStorage from "@react-native-async-storage/async-storage";
import { Analytics, getAnalytics, isSupported } from "firebase/analytics";
import { getApp, getApps, initializeApp } from "firebase/app";
import type { Auth, Persistence } from "firebase/auth";
import * as firebaseAuth from "firebase/auth";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: "AIzaSyAZbGC0Lh5lA4vNuZLWRX2BRqcMfwIhIfw",
  authDomain: "kopi-aceh-auth.firebaseapp.com",
  projectId: "kopi-aceh-auth",
  storageBucket: "kopi-aceh-auth.firebasestorage.app",
  messagingSenderId: "81264286539",
  appId: "1:81264286539:web:9e12e847f542482b13a6ce",
  measurementId: "G-R45RHQ1PWJ",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let auth: Auth;

if (Platform.OS === "web") {
  auth = firebaseAuth.getAuth(app);
} else {
  const getReactNativePersistence = (
    firebaseAuth as unknown as {
      getReactNativePersistence?: (storage: typeof AsyncStorage) => Persistence;
    }
  ).getReactNativePersistence;

  try {
    auth = getReactNativePersistence
      ? firebaseAuth.initializeAuth(app, {
          persistence: getReactNativePersistence(AsyncStorage),
        })
      : firebaseAuth.getAuth(app);
  } catch {
    auth = firebaseAuth.getAuth(app);
  }
}

let analytics: Analytics | undefined;

if (Platform.OS === "web") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { analytics, app, auth };