import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getMessaging } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: "AIzaSyB3StqNhXPYNjLtf6MMiBkUXMOYCUB0bJg",
  authDomain: "cloud-chat-app-78918.firebaseapp.com",
  projectId: "cloud-chat-app-78918",
  storageBucket: "cloud-chat-app-78918.firebasestorage.app",
  messagingSenderId: "121432980216",
  appId: "1:121432980216:web:75195213c9099926e9590d"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

// Messaging might fail if not supported (e.g., in Safari or Incognito)
let messaging: any = null;
try {
  messaging = getMessaging(app);
} catch (e) {
  console.warn("Firebase Messaging not supported", e);
}

export const fcmVapidKey = "BKYvRXp8v2RvEusrnCfHN5HwC1oLKoTz9DrMnkTkqmTIj3W3jIg43WU0ov26JsOAeIeDzMD0yNW52w2siBwOdPg";
export { messaging };
