import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBXkjfgloDWfKn9s-MkVSnF4gwmD3xWfKY",
  authDomain: "expo-projects-bb309.firebaseapp.com",
  projectId: "expo-projects-bb309",
  storageBucket: "expo-projects-bb309.firebasestorage.app",
  messagingSenderId: "17620360245",
  appId: "1:17620360245:web:79ab19009716de69baa57c",
  measurementId: "G-LWNR6X56VJ"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export const db = getFirestore(app);
