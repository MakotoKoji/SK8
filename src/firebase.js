// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/authentication";
import { getDatabase } from "firebase/database";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBRlj5-iUcSQ3W8drnBWetN0nOoMFgoknU",
  authDomain: "bosssk8-b2b2c.firebaseapp.com",
  projectId: "bosssk8-b2b2c",
  storageBucket: "bosssk8-b2b2c.firebasestorage.app",
  messagingSenderId: "953047849387",
  appId: "1:953047849387:web:47c882c1cb562f4cf49aee",
  measurementId: "G-8D73N0MDZC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
const analytics = getAnalytics(app);