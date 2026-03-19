import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"
import { db } from "./firebase"

export interface ProgressData {
  completedCount: number
  currentChordIndex: number
  lastScreen?: "practice" | "song"
  lastSongKey?: string
}

export async function loadProgressFromFirebase(userId: string): Promise<ProgressData | null> {
  try {
    const docRef = doc(db, "progress", userId)
    const snap = await getDoc(docRef)
    if (snap.exists()) {
      const data = snap.data()
      return {
        completedCount: data.completedCount ?? 0,
        currentChordIndex: data.currentChordIndex ?? 0,
        lastScreen: data.lastScreen,
        lastSongKey: data.lastSongKey,
      }
    }
    return null
  } catch (error) {
    console.error("Firebase load failed:", error)
    return null
  }
}

export async function saveProgressToFirebase(userId: string, data: ProgressData): Promise<void> {
  const docRef = doc(db, "progress", userId)
  await setDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

export async function resetProgressInFirebase(userId: string): Promise<void> {
  const docRef = doc(db, "progress", userId)
  await setDoc(docRef, {
    completedCount: 0,
    currentChordIndex: 0,
    lastScreen: "practice",
    lastSongKey: null,
    updatedAt: serverTimestamp(),
  })
}
