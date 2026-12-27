// 체험 모드용 예시 데이터. 로컬 에뮬레이터(demo- 프로젝트)에만 쓴다.
import { initializeTestEnvironment } from "@firebase/rules-unit-testing"
import { doc, setDoc, Timestamp, type Firestore } from "firebase/firestore"
import { addDays, today, weekDays, weekOf } from "../src/lib/week.ts"

const PROJECT = "demo-til-ranch"
const now = today()
const W = weekOf(now)
const people = [
  "나",
  "하린",
  "도윤",
  "서아",
  "지호",
  "유나",
  "민재",
  "소율",
  "태오",
  "은채",
  "준서",
  "다인",
  "시우",
  "라온",
  "해솔",
  "가온",
]
const topics: [string, string, string[]][] = [
  [
    "스크롤 위치를 되돌리는 법",
    "목록에서 상세로 갔다가 돌아올 때 위치가 맨 위로 튀었다. 라우터의 스크롤 복원을 켜니 해결됐다.",
    ["react", "ux"],
  ],
  [
    "인덱스는 순서가 중요하다",
    "복합 인덱스는 왼쪽부터 쓰인다. 같은 열이라도 순서를 바꾸니 조회 계획이 완전히 달라졌다.",
    ["db"],
  ],
  [
    "커밋을 작게 나누기",
    "리뷰를 받을 때 한 커밋에 한 가지 이유만 담으니 질문이 절반으로 줄었다.",
    ["git"],
  ],
  [
    "색 대비를 숫자로 확인하기",
    "눈으로는 괜찮아 보였던 회색 글자가 기준에 못 미쳤다. 조금만 어둡게 해도 훨씬 읽기 편하다.",
    ["design"],
  ],
  [
    "테스트 이름을 문장으로",
    "무엇을 확인하는지 문장으로 적으니 실패했을 때 코드를 열지 않아도 알 수 있었다.",
    ["test"],
  ],
  [
    "캐시를 지우는 시점",
    "저장이 끝난 뒤에 지워야 한다. 먼저 지우면 옛 값이 다시 채워진다.",
    ["backend"],
  ],
  [
    "회의록은 결정부터",
    "논의 순서대로 쓰지 말고 결정한 것을 맨 위에 두니 다시 묻는 사람이 없었다.",
    ["일하는법"],
  ],
]
const env = await initializeTestEnvironment({
  projectId: PROJECT,
  firestore: { host: "127.0.0.1", port: 8180 },
})
await env.withSecurityRulesDisabled(async (c) => {
  const db = c.firestore() as unknown as Firestore
  const jobs: Promise<void>[] = []
  const put = (path: string, d: object) => jobs.push(setDoc(doc(db, path), d))
  people.forEach((name, p) => {
    const uid = p === 0 ? "demo-me" : `demo-${p}`
    put(`users/${uid}`, { name, updatedAt: Timestamp.now() })
    for (let w = 0; w < (p === 0 ? 7 : 4); w++) {
      const week = addDays(W, -7 * w)
      // 체험 계정의 이번 주는 오늘 칸을 비워 직접 키워 볼 수 있게 한다
      const want =
        p === 0
          ? [3, 7, 5, 7, 2, 6, 7][w]
          : w === 0
            ? 1 + ((p * 3) % 7)
            : 1 + ((p * 5 + w * 3) % 7)
      const pool = weekDays(week).filter((d) => (p === 0 ? d < now : d <= now))
      const days = pool.slice(0, want)
      if (!days.length) continue
      const wil = w > 0 ? (p + w) % 4 !== 0 : p % 3 === 1
      const at = (d: string) =>
        Timestamp.fromMillis(
          Math.min(
            Date.now() - p * 60_000,
            Date.parse(d + "T11:00:00Z") + p * 60_000
          )
        )
      days.forEach((date, i) => {
        const [title, body, tags] = topics[(p * 2 + w + i) % topics.length]
        put(`tils/${uid}_${date}`, {
          uid,
          name,
          date,
          week,
          month: date.slice(0, 7),
          title,
          body,
          tags,
          visibility: p === 0 && i === 1 ? "private" : "public",
          hidden: false,
          cheers: (p + i) % 5,
          createdAt: at(date),
          updatedAt: at(date),
        })
      })
      const last = days[days.length - 1]
      put(`sheep/${uid}_${week}`, {
        uid,
        name,
        week,
        days,
        last,
        stage: days.length,
        wil,
        cheers: (p * 3 + w) % 9,
        updatedAt: at(last),
      })
      if (wil)
        put(`wils/${uid}_${week}`, {
          uid,
          name,
          week,
          visibility: "public",
          hidden: false,
          cheers: (p * 2 + w) % 8,
          comments: 0,
          lastComment: "",
          createdAt: at(addDays(week, 6)),
          updatedAt: at(addDays(week, 6)),
          learned: [
            "이번 주는 **작게 나누는 것**이 주제였다. 일을 반나절 크기로 자르니 막히는 지점이 빨리 보였다.\n\n- 큰 작업은 첫 결과물부터 정하기\n- 모르는 것은 먼저 30분만 조사하기",
            "성능 문제를 추측으로 고치려다 하루를 썼다. 먼저 재고, 그다음에 고치는 순서를 지키기로 했다.",
            "디자인 시안과 실제 화면의 차이를 줄이는 데 시간을 썼다. 간격 규칙을 정하고 나니 고민이 줄었다.",
          ][(p + w) % 3],
          sites: ["https://web.dev/ 화면 성능을 배우기 좋은 글 모음"],
          todos: [
            `${w > 1 ? "x" : "-"} 느린 화면 두 곳 측정하기`,
            "- 읽던 책 3장까지 끝내기",
          ],
        })
    }
  })
  put("admins/demo-me", {})
  put(`reports/tils~demo-3_${W}_demo-5`, {
    uid: "demo-5",
    path: `tils/demo-3_${W}`,
    reason: "신고 화면 확인용 예시입니다",
    done: false,
    createdAt: Timestamp.now(),
  })
  await Promise.all(jobs)
  console.log(`예시 문서 ${jobs.length}개를 넣었습니다`)
})
await env.cleanup()
const r = await fetch(
  `http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:batchCreate`,
  {
    method: "POST",
    headers: {
      Authorization: "Bearer owner",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      users: [
        {
          localId: "demo-me",
          email: "me@example.com",
          emailVerified: true,
          displayName: "나",
          providerUserInfo: [
            {
              providerId: "google.com",
              rawId: "demo-me",
              email: "me@example.com",
              displayName: "나",
            },
          ],
        },
      ],
    }),
  }
)
if (!r.ok) throw new Error(await r.text())
