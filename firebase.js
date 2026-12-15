import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyDIgr6WBRHkEK9RCfILbvPI1t6ycg8u12Y",
  authDomain: "randomnewsapp.firebaseapp.com",
  projectId: "randomnewsapp",
  storageBucket: "randomnewsapp.firebasestorage.app",
  messagingSenderId: "88895896104",
  appId: "1:88895896104:web:bb5159437c9851b560131d"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});