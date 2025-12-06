import { initializeApp, getApps } from "firebase/app";
import { getAuth, signInAnonymously, setPersistence, browserSessionPersistence, Auth } from "firebase/auth";
import { getFirestore, collection, addDoc, Firestore } from "firebase/firestore";
import { OrderData } from "../types";

// NOTE: in a real app, these should be populated with real config
// For this generation, we assume the environment might provide them or they are placeholders.
// If config is invalid, we will fallback to WhatsApp-only mode gracefully.
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "demo-key",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "demo.firebaseapp.com",
  projectId: process.env.FIREBASE_PROJECT_ID || "demo-project",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "demo.appspot.com",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: process.env.FIREBASE_APP_ID || "1:123456789:web:abcdef"
};

let db: Firestore | null = null;
let auth: Auth | null = null;
let isInitialized = false;

export const initFirebase = async () => {
  if (isInitialized) return;
  
  // Check if config looks somewhat valid (not default placeholders) to avoid errors in console
  if (firebaseConfig.apiKey === "demo-key") {
    console.warn("Firebase config missing. Running in offline/demo mode.");
    return;
  }

  try {
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    db = getFirestore(app);
    
    await setPersistence(auth, browserSessionPersistence);
    await signInAnonymously(auth);
    isInitialized = true;
    console.log("Firebase initialized successfully");
  } catch (error) {
    console.error("Firebase init failed:", error);
    db = null;
    auth = null;
  }
};

export const saveOrderToFirestore = async (order: OrderData): Promise<boolean> => {
    if (!db) return false;
    try {
        await addDoc(collection(db, "orders"), order);
        return true;
    } catch (error) {
        console.error("Error saving order:", error);
        return false;
    }
};

export const getUserId = () => {
    return auth?.currentUser?.uid || `guest-${Date.now()}`;
};
