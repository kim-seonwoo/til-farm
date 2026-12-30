import { PluginGuide } from "@/components/plugin-guide"
import { lang, saveLang, t } from "@/lib/i18n"
import type { ReactNode } from "react"
import { Link } from "react-router"
import { Sheep } from "@/components/sheep"
import { STAGES } from "@/lib/sheep"

// 빌드할 때 HTML로 구워지므로 오늘 날짜나 로그인 상태를 쓰지 않는다
const WEEK = "2026-12-21"
const ko = {
  title: ["오늘 배운 것을 쓰면", "양이 자라요"],
  intro:
    "TIL Farm은 매일의 TIL과 매주의 WIL을 쓰며 나만의 양 목장을 키우는 학습 기록 서비스예요.",
  stages: "하루 쓸 때마다 한 단계씩",
  day: (n: number) => `${n}일`,
  how: "이렇게 키워요",
  faq: "자주 묻는 질문",
  steps: [
    [
      "오늘 배운 것을 TIL로 써요",
      "하루 하나, 열 글자부터 쓸 수 있어요. 마크다운을 지원하고, 놓친 날은 그 주 일요일까지 채울 수 있어요.",
    ],
    [
      "쓴 날만큼 양이 자라요",
      "월요일마다 새 양을 키우기 시작해요. 하루 쓰면 털뭉치, 7일을 채우면 그 주의 희귀 양이 돼요.",
    ],
    [
      "한 주를 WIL로 정리해요",
      "그 주의 TIL을 한자리에 모아 보면서 배운 것, 공유할 사이트, 다음 주에 할 일을 적어요. 다 쓰면 양이 장식을 달아요.",
    ],
    [
      "내 목장에서 다시 만나요",
      "키운 양은 울타리 안을 돌아다녀요. 양을 누르면 그 주에 언제 썼는지 볼 수 있고, 친구의 목장에 건초도 줄 수 있어요.",
    ],
  ],
  questions: [
    [
      "TIL과 WIL이 뭔가요?",
      "TIL은 Today I Learned, 오늘 배운 것을 짧게 남기는 기록이에요. WIL은 Weekly I Learned, 한 주 동안 배운 것을 돌아보는 글이에요.",
    ],
    ["무료인가요?", "네. Google 계정으로 로그인하면 바로 쓸 수 있어요."],
    [
      "쓴 글은 누가 볼 수 있나요?",
      "로그인한 사용자가 볼 수 있고, 글마다 나만 보기로 바꿀 수 있어요. 나만 보기로 써도 양은 똑같이 자라요.",
    ],
    [
      "개발자가 아니어도 되나요?",
      "그럼요. 공부, 독서, 업무, 취미처럼 배운 것이 있다면 무엇이든 괜찮아요.",
    ],
  ],
}
const enText: typeof ko = {
  title: ["Write what you learned.", "Grow a sheep."],
  intro:
    "TIL Farm is a learning journal where daily TILs and weekly WILs raise your own flock of sheep.",
  stages: "One stage for every day you write",
  day: (n) => `Day ${n}`,
  how: "How it works",
  faq: "Questions",
  steps: [
    [
      "Write a TIL each day",
      "One a day, from as little as 10 characters. Markdown works, and you can fill in a missed day until that Sunday.",
    ],
    [
      "Your sheep grows with you",
      "A new sheep starts every Monday. One day gets you a fluffball. All seven get you that week's rare sheep.",
    ],
    [
      "Wrap up the week with a WIL",
      "See the week's TILs in one place, then note what you learned, links to share, and what to do next. Finishing it earns your sheep a decoration.",
    ],
    [
      "Meet them all on your farm",
      "Your sheep wander around inside the fence. Tap one to see which days you wrote that week, or visit a friend's farm and give their sheep some hay.",
    ],
  ],
  questions: [
    [
      "What are TIL and WIL?",
      "TIL stands for Today I Learned, a short note on something you learned that day. WIL stands for Weekly I Learned, a look back at the whole week.",
    ],
    ["Is it free?", "Yes. Sign in with a Google account and start writing."],
    [
      "Who can read my posts?",
      "Anyone who is signed in. You can also set any post to Only me, and your sheep grows just the same.",
    ],
    [
      "When does a week start?",
      "Weeks run from Monday to Sunday in Korea time (KST), wherever you are.",
    ],
  ],
}
const c = lang === "en" ? enText : ko

/** 검색 로봇도 따라갈 수 있게 진짜 링크로 둔다. */
function LangLink() {
  const next = lang === "ko" ? "en" : "ko"
  return (
    <a
      href={next === "en" ? "/en" : "/"}
      hrefLang={next}
      lang={next}
      onClick={() => saveLang(next)}
      className="rounded-lg px-2 py-2 text-sm text-muted-foreground hover:text-foreground"
    >
      {next === "en" ? "English" : "한국어"}
    </a>
  )
}

export function Landing({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl px-5">
      <header className="flex h-16 items-center justify-between">
        <span className="text-lg font-bold tracking-tight">TIL Farm</span>
        <LangLink />
      </header>
      <main>
        <section className="grid items-center gap-8 py-8 md:grid-cols-[1fr_22rem] md:py-16">
          <div>
            <h1 className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl sm:leading-tight">
              {c.title[0]}
              <br />
              {c.title[1]}
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
              {c.intro}
            </p>
            <div className="mt-8 max-w-sm">{children}</div>
          </div>
          <div className="mx-auto">
            <Sheep stage={6} week={WEEK} size={340} />
          </div>
        </section>
        <section className="rounded-2xl bg-pasture p-6 sm:p-8">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            {c.stages}
          </h2>
          <ol className="mt-7 flex flex-wrap items-end justify-between gap-x-3 gap-y-6">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <li key={n} className="flex flex-col items-center gap-2 text-sm">
                <Sheep stage={n} week={WEEK} uid={`s${n}`} size={132} lazy />
                <span className="text-center">
                  <strong className="block font-semibold">{c.day(n)}</strong>
                  {n === 7 ? t("희귀 양") : STAGES[n]}
                </span>
              </li>
            ))}
          </ol>
        </section>
        <section className="py-16">
          <h2 className="text-2xl font-bold tracking-tight">{c.how}</h2>
          <ol className="mt-4 divide-y">
            {c.steps.map(([t, d]) => (
              <li
                key={t}
                className="grid gap-x-10 gap-y-1.5 py-6 md:grid-cols-[18rem_1fr]"
              >
                <h3 className="text-lg font-semibold">{t}</h3>
                <p className="max-w-xl leading-relaxed text-muted-foreground">
                  {d}
                </p>
              </li>
            ))}
          </ol>
        </section>
        <section className="pb-16">
          <h2 className="text-2xl font-bold tracking-tight">{c.faq}</h2>
          <dl className="mt-4 grid gap-x-12 gap-y-8 pt-4 md:grid-cols-2">
            {c.questions.map(([q, a]) => (
              <div key={q}>
                <dt className="font-semibold">{q}</dt>
                <dd className="mt-2 leading-relaxed text-muted-foreground">
                  {a}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-10">
            <PluginGuide />
          </div>
        </section>
      </main>
      <footer className="border-t py-8 text-sm text-muted-foreground">
        <Link
          to={lang === "en" ? "/en/privacy" : "/privacy"}
          className="underline underline-offset-2"
        >
          {t("개인정보 처리방침")}
        </Link>
      </footer>
    </div>
  )
}
