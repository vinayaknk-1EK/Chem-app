import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore'

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCf7v7u3G8R7Y9aGb2H8x1V3V4W5X6Y7Z",
  authDomain: "chem-app-project.firebaseapp.com",
  projectId: "chem-app-project",
  storageBucket: "chem-app-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef1234567890"
}

const firebaseApp = initializeApp(firebaseConfig)
const auth = getAuth(firebaseApp)
const db = getFirestore(firebaseApp)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App auth={auth} db={db} />
  </StrictMode>
)
