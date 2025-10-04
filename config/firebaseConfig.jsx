// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAuxABFiUuGf_82N0aoNXktqzgQBr5cak8",
  authDomain: "autoconnect-final.firebaseapp.com",
  projectId: "autoconnect-final",
  storageBucket: "autoconnect-final.firebasestorage.app",
  messagingSenderId: "1087962277283",
  appId: "1:1087962277283:web:2bbbdcd6210c277ddae616",
  measurementId: "G-Z62HYV288V"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
})
export const db = getFirestore(app);
export const storage = getStorage(app);
