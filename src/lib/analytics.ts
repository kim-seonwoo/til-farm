import { useSyncExternalStore } from "react"
import { DEMO } from "./firebase"

const ID: string = DEMO
  ? ""
  : (import.meta.env.VITE_FIREBASE_MEASUREMENT_ID ?? "")
const KEY = "analytics"
type Choice = "yes" | "no" | null
const w = globalThis as unknown as {
  dataLayer?: unknown[]
  [k: `ga-disable-${string}`]: boolean
}

function blocked() {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  return nav.doNotTrack === "1" || !!nav.globalPrivacyControl
}
function read(): Choice {
  if (!ID || blocked()) return "no"
  try {
    const v = localStorage.getItem(KEY)
    return v === "yes" || v === "no" ? v : null
  } catch {
    return "no"
  }
}

const listeners = new Set<() => void>()
/** null이면 아직 묻지 않은 것이다. 동의하기 전에는 Google에 아무것도 보내지 않는다. */
export const useConsent = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    read,
    () => "no" as Choice
  )
/** 추적 거부가 켜져 있거나 측정 ID가 없으면 고를 것도 없다. */
export const canChoose = () => !!ID && !blocked()

export function setConsent(yes: boolean) {
  try {
    localStorage.setItem(KEY, yes ? "yes" : "no")
  } catch {
    return
  }
  if (ID) w[`ga-disable-${ID}`] = !yes
  if (!yes)
    for (const c of document.cookie.split("; ")) {
      const name = c.split("=")[0]
      if (name.startsWith("_ga"))
        document.cookie = `${name}=; max-age=0; path=/; domain=${location.hostname}`
    }
  listeners.forEach((f) => f())
}

// gtag.js는 배열이 아니라 arguments 객체만 명령으로 읽는다
function gtag(..._: unknown[]) {
  void _
  // eslint-disable-next-line prefer-rest-params
  w.dataLayer!.push(arguments)
}

/** 글과 목장 주소에는 사용자 ID가 있으므로 종류만 남긴다. */
const cleanPath = (path: string) =>
  path.replace(/^\/(ranch|til|wil)\/.*/, "/$1/id")
function cleanReferrer() {
  try {
    const { origin } = new URL(document.referrer)
    return origin === location.origin ? "" : origin
  } catch {
    return ""
  }
}

let started = false
/** 첫 page_view는 태그가 스스로 보낸다. 시작했으면 true. */
function start(path: string) {
  if (started) return false
  started = true
  w.dataLayer = w.dataLayer ?? []
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  })
  // 반드시 "js"보다 먼저 둔다. 뒤에 두면 첫 page_view에 원래 주소(사용자 ID)가 실려 나간다
  gtag("set", {
    page_location: location.origin + cleanPath(path),
    page_referrer: cleanReferrer(),
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })
  gtag("js", new Date())
  gtag("config", ID)
  const s = document.createElement("script")
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`
  document.head.append(s)
  return true
}

export function trackPage(path: string) {
  if (read() !== "yes" || start(path)) return
  const page_location = location.origin + cleanPath(path)
  gtag("set", { page_location })
  gtag("event", "page_view", { page_location })
}
export function track(
  name: "sign_up" | "til_create" | "wil_create",
  params: Record<string, string | number> = {}
) {
  if (read() !== "yes") return
  start(location.pathname)
  gtag("event", name, params)
}
