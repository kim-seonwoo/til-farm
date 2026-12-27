import { initializeApp } from "firebase/app"
import { connectAuthEmulator, getAuth } from "firebase/auth"
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore"

const env = import.meta.env
/** 에뮬레이터로 도는 체험 모드. 실제 Firebase에는 연결하지 않는다. */
export const DEMO = env.VITE_DEMO === "1"
export const CONFIGURED = DEMO || !!env.VITE_FIREBASE_API_KEY

const app = initializeApp(
  DEMO || !CONFIGURED
    ? { apiKey: "demo", projectId: "demo-til-ranch", authDomain: "localhost" }
    : {
        apiKey: env.VITE_FIREBASE_API_KEY,
        authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: env.VITE_FIREBASE_PROJECT_ID,
        appId: env.VITE_FIREBASE_APP_ID,
      }
)
export const auth = getAuth(app)
export const db = getFirestore(app)
if (DEMO) {
  connectAuthEmulator(auth, "http://127.0.0.1:9199", { disableWarnings: true })
  connectFirestoreEmulator(db, "127.0.0.1", 8180)
}
