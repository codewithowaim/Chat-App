import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD2Dpr4wfIL98xaODrABGDaOs1zf3jDQEs",
  authDomain: "chatapp-fde15.firebaseapp.com",
  projectId: "chatapp-fde15",
  storageBucket: "chatapp-fde15.firebasestorage.app",
  messagingSenderId: "128341771809",
  appId: "1:128341771809:web:b67eb41823c689feab8560",
  measurementId: "G-E0D4BZCTCS",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
