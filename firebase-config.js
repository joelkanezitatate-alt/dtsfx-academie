
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// Configuration de DTS FX Academy
const firebaseConfig = {
  apiKey: "AIzaSyDxzAaUKQxNlDcQUJCCh1NlwiyIb7OtJpg",
  authDomain: "dts-fx-academy.firebaseapp.com",
  projectId: "dts-fx-academy",
  storageBucket: "dts-fx-academy.firebasestorage.app",
  messagingSenderId: "1051940952961",
  appId: "1:1051940952961:web:9e74a7bca9412d71be6680"
};

// Initialisation de Firebase
const app = initializeApp(firebaseConfig);

// Services Firebase
const auth = getAuth(app);
const db = getFirestore(app);

// Exportation pour les autres fichiers JavaScript
export { app, auth, db };
