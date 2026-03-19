import { initializeApp, getApps } from "firebase/app"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyCLrq9T2_HGFSkq8BhIl1Wn6jCk-cKza6k",
  authDomain: "piano-3931e.firebaseapp.com",
  projectId: "piano-3931e",
  storageBucket: "piano-3931e.firebasestorage.app",
  messagingSenderId: "963087638259",
  appId: "1:963087638259:web:a9c53981b74c97a1902186",
}

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig)

export const db = getFirestore(app)
