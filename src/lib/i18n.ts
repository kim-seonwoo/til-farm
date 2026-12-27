import { en } from "./en.ts"

export type Lang = "ko" | "en"
const KEY = "lang"
const g = globalThis as { __LANG__?: Lang; location?: Location }

function saved(): Lang | null {
  try {
    const v = localStorage.getItem(KEY)
    return v === "ko" || v === "en" ? v : null
  } catch {
    return null
  }
}
export function saveLang(v: Lang, onlyIfEmpty = false) {
  try {
    if (!onlyIfEmpty || !saved()) localStorage.setItem(KEY, v)
  } catch {
    // 저장하지 못하면 다음 방문 때 다시 고른다
  }
}
function detect(): Lang {
  if (g.__LANG__) return g.__LANG__
  if (!g.location) return "ko"
  const path = g.location.pathname
  if (/^\/en(\/|$)/.test(path)) return "en"
  const s = saved()
  if (s) return s
  // 검색되는 한국어 주소는 브라우저 언어와 상관없이 한국어로 둔다
  if (path === "/" || path === "/privacy") return "ko"
  return navigator.language.startsWith("ko") ? "ko" : "en"
}
/** 화면을 여는 동안 바뀌지 않는다. 바꾸면 새로 연다. */
export const lang: Lang = detect()

export function switchLang() {
  const next: Lang = lang === "ko" ? "en" : "ko"
  saveLang(next)
  const base = location.pathname.replace(/^\/en(?=\/|$)/, "") || "/"
  const open = base === "/" || base === "/privacy"
  const to = open && next === "en" ? "/en" + (base === "/" ? "" : base) : base
  location.assign(to + location.search)
}

/** 한국어 문장이 열쇠다. en.ts에 번역이 없으면 컴파일 오류가 난다. {0}, {1}에 값을 넣는다. */
export function t(
  key: keyof typeof en,
  ...args: (string | number | false)[]
): string {
  return (lang === "en" ? en[key] : key).replace(/\{(\d)\}/g, (_, i) =>
    String(args[+i] === false ? "" : (args[+i] ?? ""))
  )
}
