import { initializeApp, getApps } from "firebase/app";
import { getAuth, FacebookAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyBFuaDdoa3cHQhfLqSAhfKl42n3-FkL3TU",
    authDomain: "token-clinic-ad19d.firebaseapp.com",
    projectId: "token-clinic-ad19d",
    storageBucket: "token-clinic-ad19d.firebasestorage.app",
    messagingSenderId: "839464743346",
    appId: "1:839464743346:web:8f32a1a71c56985b3774ab",
    measurementId: "G-V9EL94C2L7"
  };

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const facebookProvider = new FacebookAuthProvider();