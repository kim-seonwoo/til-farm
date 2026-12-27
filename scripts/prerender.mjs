// dist/index.html 하나로 공개 페이지(한국어, 영어)와 로그인 뒤 화면(app.html)을 만든다
import { readFileSync, rmSync, writeFileSync } from "node:fs"

const src = readFileSync("dist/index.html", "utf8")
const SEO = /<!--\s*seo\s*-->([\s\S]*)<!--\s*\/seo\s*-->/
const APP = /<!--\s*app\s*-->/
if (!SEO.test(src) || !APP.test(src))
  throw new Error("index.html의 표시를 찾지 못함")
const site = "https://til-farm.web.app"
const page = (file, lang, head, body) =>
  writeFileSync(
    `dist/${file}`,
    src
      .replace('<html lang="ko"', `<html lang="${lang}"`)
      .replace(SEO, () => head)
      .replace(APP, () => body)
  )
const intro = (html) => `<div id="prerender">${html}</div>`

// 언어는 모듈을 읽을 때 정해지므로 언어마다 새로 읽는다
async function render(lang) {
  globalThis.__LANG__ = lang
  const m = await import(`../dist-ssr/prerender.js?${lang}`)
  return { landing: m.landing(), privacy: m.privacy() }
}
const ko = await render("ko")
const en = await render("en")

const koHead = src.match(SEO)[1]
const swap = {
  "TIL Farm | TIL을 쓰면 양이 자라는 학습 기록 서비스":
    "TIL Farm | A learning journal that grows sheep",
  "오늘 배운 것을 TIL로 쓰면 양이 한 단계씩 자라요. 매주 WIL로 정리하고 나만의 양 목장을 키우는 무료 학습 기록 서비스, TIL Farm.":
    "Write what you learned today and your sheep grows a stage. Wrap up each week with a WIL and raise your own farm. A free learning journal.",
  "TIL Farm | 오늘 배운 것을 쓰면 양이 자라요":
    "TIL Farm | Write what you learned. Grow a sheep.",
  "매일 TIL을 쓰고 매주 WIL로 정리하며 나만의 양 목장을 키워 보세요.":
    "Write a TIL each day, wrap up the week with a WIL, and raise your own farm.",
  "1단계 털뭉치부터 7단계 희귀 양까지 자라는 클레이 양 일곱 마리":
    "Seven clay sheep growing from a fluffball to a rare sheep",
  "TIL과 WIL을 쓰며 양 목장을 키우는 학습 기록 서비스":
    "A learning journal where daily TILs and weekly WILs raise a flock of sheep",
  '"inLanguage": "ko"': '"inLanguage": "en"',
  ko_KR: "en_US",
  "/og.png": "/og-en.png",
  '"alternateName": "틸팜",': "",
}
let enHead = koHead
for (const [a, b] of Object.entries(swap)) {
  if (!enHead.includes(a))
    throw new Error(`영어 머리말에서 바꿀 문구가 없음: ${a}`)
  enHead = enHead.replaceAll(a, b)
}
enHead = enHead
  .replace(/(rel="canonical"\s+href=")[^"]*/, `$1${site}/en`)
  .replace(/(property="og:url"\s+content=")[^"]*/, `$1${site}/en`)
if (/[가-힣]/.test(enHead)) throw new Error("영어 머리말에 한국어가 남아 있음")

const legal = (title, desc, path) => `<title>${title}</title>
    <meta name="description" content="${desc}" />
    <link rel="canonical" href="${site}${path}" />
    <link rel="alternate" hreflang="ko" href="${site}/privacy" />
    <link rel="alternate" hreflang="en" href="${site}/en/privacy" />`

page(
  "app.html",
  "ko",
  '<title>TIL Farm</title>\n    <meta name="robots" content="noindex" />',
  ""
)
page(
  "privacy.html",
  "ko",
  legal(
    "개인정보 처리방침 | TIL Farm",
    "TIL Farm이 수집하는 정보와 쓰는 목적, 보관과 삭제 방법을 안내합니다.",
    "/privacy"
  ),
  ko.privacy
)
page(
  "en-privacy.html",
  "en",
  legal(
    "Privacy policy | TIL Farm",
    "What TIL Farm collects, why, how long it is kept, and how to delete it.",
    "/en/privacy"
  ),
  en.privacy
)
page("en.html", "en", enHead, intro(en.landing))
page("index.html", "ko", koHead, intro(ko.landing))
if (/[가-힣]/.test(en.landing.replace("한국어", "") + en.privacy))
  throw new Error("영어 화면에 한국어가 남아 있음")
rmSync("dist-ssr", { recursive: true })
console.log("한국어와 영어 공개 페이지, 앱 화면을 만들었습니다")
