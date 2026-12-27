import { lang, saveLang, t } from "./i18n.ts"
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
import { track } from "./analytics"
import { auth } from "./firebase"
import { getProfile, isAdmin, saveProfile, type Me } from "./data"

type State = {
  me: Me | null
  loading: boolean
  failed: boolean
  rename: (name: string) => Promise<void>
}
const FLAG = "signed-in"
/** 지난번에 로그인한 채로 떠났는지. 첫 화면을 고르는 데만 쓴다 (public/boot.js와 같은 키). */
export function wasSignedIn() {
  try {
    return !!localStorage.getItem(FLAG)
  } catch {
    return false
  }
}
function remember(on: boolean) {
  try {
    if (on) {
      localStorage.setItem(FLAG, "1")
      saveLang(lang, true)
    } else localStorage.removeItem(FLAG)
  } catch {
    // 저장소를 못 쓰면 매번 소개 화면부터 보여 준다
  }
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
        remember(!!u)
        if (!u) return set({ me: null, loading: false, failed: false })
        try {
          let name = await getProfile(u.uid)
          if (!name) {
            name = (u.displayName ?? "").trim().slice(0, 20) || t("새 목장주")
            await saveProfile(u.uid, name)
            track("sign_up", { method: "google" })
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
        name: t("나"),
      })
    )
  )
export const logOut = () => signOut(auth)
