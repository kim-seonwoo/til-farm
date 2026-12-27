import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
} from "firebase/auth"
import { auth } from "./firebase"
import { getProfile, isAdmin, saveProfile, type Me } from "./data"

type State = {
  me: Me | null
  loading: boolean
  failed: boolean
  rename: (name: string) => Promise<void>
}
const Ctx = createContext<State | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [st, set] = useState<{
    me: Me | null
    loading: boolean
    failed: boolean
  }>({ me: null, loading: true, failed: false })
  useEffect(
    () =>
      onAuthStateChanged(auth, async (u) => {
        if (!u) return set({ me: null, loading: false, failed: false })
        try {
          let name = await getProfile(u.uid)
          if (!name) {
            name = (u.displayName ?? "").trim().slice(0, 20) || "새 목장주"
            await saveProfile(u.uid, name)
          }
          set({
            me: { uid: u.uid, name, admin: await isAdmin(u.uid) },
            loading: false,
            failed: false,
          })
        } catch {
          set({ me: null, loading: false, failed: true })
        }
      }),
    []
  )
  const rename = async (name: string) => {
    if (!st.me) return
    await saveProfile(st.me.uid, name)
    set({ ...st, me: { ...st.me, name } })
  }
  return <Ctx.Provider value={{ ...st, rename }}>{children}</Ctx.Provider>
}
export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error("AuthProvider 밖에서 호출됨")
  return c
}
/** 로그인이 끝난 화면에서만 쓴다. */
export function useMe() {
  const { me } = useAuth()
  if (!me) throw new Error("로그인 전에 호출됨")
  return me
}
export const signInGoogle = () =>
  signInWithPopup(auth, new GoogleAuthProvider())
export const signInDemo = () =>
  signInWithCredential(
    auth,
    GoogleAuthProvider.credential(
      JSON.stringify({
        sub: "demo-me",
        email: "me@example.com",
        email_verified: true,
        name: "나",
      })
    )
  )
export const logOut = () => signOut(auth)
