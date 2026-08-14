import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth";
const firebaseconfig = {
  apiKey : import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain : "ai-interview-fb774.firebaseapp.com",
  projectId : "ai-interview-fb774",
  storageBucket: "ai-interview-fb774.firebasestorage.app",
  messagingSenderId: "1026105734699",
  appId: "1:1026105734699:web:09ed8572cceead7b355c6e"

};

const app = initializeApp(firebaseconfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export {auth,provider};

