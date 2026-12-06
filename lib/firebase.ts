import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDznSBPRB_cG5WIFkWONqX9jOdxwlSjCWo",
  authDomain: "foodbridge-daa18.firebaseapp.com",
  projectId: "foodbridge-daa18",
  storageBucket: "foodbridge-daa18.firebasestorage.app",
  messagingSenderId: "316729705797",
  appId: "1:316729705797:web:6264518b6165bd61c92a2c",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);