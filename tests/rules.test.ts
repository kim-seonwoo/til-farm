import { readFileSync } from "node:fs"
import { afterAll, beforeAll, beforeEach, test } from "vitest"
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing"
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp as now,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore"
import { addDays, today, weekOf } from "../src/lib/week"

let env: RulesTestEnvironment
const T = today()
const W = weekOf(T)
const LAST = addDays(W, -7)

const db = (uid: string) =>
  env
    .authenticatedContext(uid, {
      firebase: { sign_in_provider: "google.com" },
    } as never)
    .firestore() as unknown as import("firebase/firestore").Firestore
const til = (uid: string, date = T, o = {}) => ({
  uid,
  name: uid,
  date,
  week: weekOf(date),
  month: date.slice(0, 7),
  title: "제목",
  body: "열 글자가 넘는 본문입니다",
  tags: [],
  visibility: "public",
  hidden: false,
  cheers: 0,
  createdAt: now(),
  updatedAt: now(),
  ...o,
})
const sheep = (uid: string, date = T, o = {}) => ({
  uid,
  name: uid,
  week: weekOf(date),
  days: [date],
  last: date,
  stage: 1,
  wil: false,
  cheers: 0,
  updatedAt: now(),
  ...o,
})
const wil = (uid: string, week = W, o = {}) => ({
  uid,
  name: uid,
  week,
  learned: "이번 주에 배운 것들입니다",
  sites: [],
  todos: [],
  visibility: "public",
  hidden: false,
  cheers: 0,
  comments: 0,
  lastComment: "",
  createdAt: now(),
  updatedAt: now(),
  ...o,
})

function post(uid: string, date = T, t = {}, s = {}) {
  const d = db(uid),
    b = writeBatch(d)
  b.set(doc(d, "tils", `${uid}_${date}`), til(uid, date, t))
  b.set(doc(d, "sheep", `${uid}_${weekOf(date)}`), sheep(uid, date, s))
  return b.commit()
}
const admin = (
  f: (d: import("firebase/firestore").Firestore) => Promise<unknown>
) =>
  env.withSecurityRulesDisabled(async (c) => {
    await f(c.firestore() as never)
  })

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-rules",
    firestore: {
      rules: readFileSync("firestore.rules", "utf8"),
      host: "127.0.0.1",
      port: 8181,
    },
  })
})
afterAll(() => env.cleanup())
beforeEach(async () => {
  await env.clearFirestore()
  await admin(async (d) => {
    for (const u of ["ann", "bob", "root"])
      await setDoc(doc(d, "users", u), { name: u })
    await setDoc(doc(d, "admins", "root"), {})
  })
})

test("TIL과 양을 함께 저장하면 통과한다", () => assertSucceeds(post("ann")))
test("TIL만 저장하면 거부한다", () =>
  assertFails(setDoc(doc(db("ann"), "tils", `ann_${T}`), til("ann"))))
test("양만 만들면 거부한다", () =>
  assertFails(setDoc(doc(db("ann"), "sheep", `ann_${W}`), sheep("ann"))))
test("단계를 부풀리면 거부한다", () =>
  assertFails(post("ann", T, {}, { stage: 7 })))
test("지난주 날짜는 거부한다", () => assertFails(post("ann", addDays(W, -1))))
test("내일 날짜는 거부한다", () => assertFails(post("ann", addDays(T, 1))))
test("다른 사람 이름으로 쓰면 거부한다", () =>
  assertFails(post("ann", T, { name: "bob" })))
test("로그인하지 않으면 읽을 수 없다", async () => {
  await post("ann")
  await assertFails(
    getDoc(
      doc(
        env.unauthenticatedContext().firestore() as never,
        "sheep",
        `ann_${W}`
      )
    )
  )
})

test("이번 주의 다른 날을 더하면 2단계, 글을 지우면 1단계로 돌아온다", async () => {
  if (T === W) return // 월요일에는 채울 다른 날이 없다
  await post("ann")
  const d = db("ann"),
    s = doc(d, "sheep", `ann_${W}`)
  const jump = writeBatch(d)
  jump.set(doc(d, "tils", `ann_${W}`), til("ann", W))
  jump.update(s, { days: [T, W], last: W, stage: 3, updatedAt: now() })
  await assertFails(jump.commit())
  const add = writeBatch(d)
  add.set(doc(d, "tils", `ann_${W}`), til("ann", W))
  add.update(s, { days: [T, W], last: W, stage: 2, updatedAt: now() })
  await assertSucceeds(add.commit())
  await assertFails(deleteDoc(doc(d, "tils", `ann_${W}`)))
  const del = writeBatch(d)
  del.delete(doc(d, "tils", `ann_${W}`))
  del.update(s, { days: [T], last: W, stage: 1, updatedAt: now() })
  await assertSucceeds(del.commit())
})

test("비공개 글은 남이 못 읽지만 양은 보인다", async () => {
  await post("ann", T, { visibility: "private" })
  await assertFails(getDoc(doc(db("bob"), "tils", `ann_${T}`)))
  await assertSucceeds(getDoc(doc(db("ann"), "tils", `ann_${T}`)))
  await assertSucceeds(getDoc(doc(db("bob"), "sheep", `ann_${W}`)))
})
test("목록 조회는 공개 조건이 있어야 한다", async () => {
  await post("ann")
  const c = collection(db("bob"), "tils")
  await assertFails(getDocs(query(c, where("month", "==", T.slice(0, 7)))))
  await assertSucceeds(
    getDocs(
      query(
        c,
        where("month", "==", T.slice(0, 7)),
        where("visibility", "==", "public"),
        where("hidden", "==", false),
        orderBy("createdAt", "desc")
      )
    )
  )
})

test("숨김은 관리자만 바꾸고, 숨긴 글은 주인이 지울 수 없다", async () => {
  await post("ann")
  await assertFails(
    updateDoc(doc(db("ann"), "tils", `ann_${T}`), { hidden: true })
  )
  await assertSucceeds(
    updateDoc(doc(db("root"), "tils", `ann_${T}`), { hidden: true })
  )
  await assertFails(getDoc(doc(db("bob"), "tils", `ann_${T}`)))
  await assertFails(
    updateDoc(doc(db("ann"), "tils", `ann_${T}`), { hidden: false })
  )
  const d = db("ann"),
    b = writeBatch(d)
  b.delete(doc(d, "tils", `ann_${T}`))
  b.update(doc(d, "sheep", `ann_${W}`), {
    days: [],
    last: T,
    stage: 0,
    updatedAt: now(),
  })
  await assertFails(b.commit())
})

test("WIL은 양의 장식과 함께만 저장된다", async () => {
  await post("ann")
  const d = db("ann")
  await assertFails(setDoc(doc(d, "wils", `ann_${W}`), wil("ann")))
  await assertFails(
    updateDoc(doc(d, "sheep", `ann_${W}`), { wil: true, updatedAt: now() })
  )
  const b = writeBatch(d)
  b.set(doc(d, "wils", `ann_${W}`), wil("ann"))
  b.update(doc(d, "sheep", `ann_${W}`), { wil: true, updatedAt: now() })
  await assertSucceeds(b.commit())
})
test("WIL은 지난주까지만 쓸 수 있다", async () => {
  const d = db("ann")
  await assertSucceeds(setDoc(doc(d, "wils", `ann_${LAST}`), wil("ann", LAST)))
  const old = addDays(W, -14)
  await assertFails(setDoc(doc(d, "wils", `ann_${old}`), wil("ann", old)))
})

function cheer(uid: string, to: string, n: number) {
  const d = db(uid),
    b = writeBatch(d)
  b.set(doc(d, "cheers", `sheep_${to}_${W}_${uid}`), {
    uid,
    kind: "sheep",
    target: `${to}_${W}`,
    createdAt: now(),
  })
  b.update(doc(d, "sheep", `${to}_${W}`), { cheers: n })
  return b.commit()
}
test("건초는 한 번만, 1씩만 는다", async () => {
  await post("ann")
  await assertFails(cheer("ann", "ann", 1))
  await assertFails(cheer("bob", "ann", 5))
  await assertFails(
    updateDoc(doc(db("bob"), "sheep", `ann_${W}`), { cheers: 1 })
  )
  await assertSucceeds(cheer("bob", "ann", 1))
  await assertFails(cheer("bob", "ann", 2))
})

function comment(uid: string, id: string, n: number) {
  const d = db(uid),
    b = writeBatch(d)
  b.set(doc(d, "wils", `ann_${W}`, "comments", id), {
    uid,
    name: uid,
    body: "좋아요",
    hidden: false,
    createdAt: now(),
  })
  b.update(doc(d, "wils", `ann_${W}`), { comments: n, lastComment: id })
  return b.commit()
}
test("댓글 수는 댓글과 함께만 바뀐다", async () => {
  await setDoc(doc(db("ann"), "wils", `ann_${W}`), wil("ann"))
  await assertFails(comment("bob", "c1", 9))
  await assertSucceeds(comment("bob", "c1", 1))
  await assertFails(
    updateDoc(doc(db("bob"), "wils", `ann_${W}`), {
      comments: 2,
      lastComment: "x",
    })
  )
  await assertSucceeds(
    getDocs(
      query(
        collection(db("root"), "wils", `ann_${W}`, "comments"),
        where("hidden", "==", false),
        orderBy("createdAt")
      )
    )
  )
  await updateDoc(doc(db("ann"), "wils", `ann_${W}`), {
    visibility: "private",
    updatedAt: now(),
  })
  await assertFails(
    getDocs(
      query(
        collection(db("bob"), "wils", `ann_${W}`, "comments"),
        where("hidden", "==", false)
      )
    )
  )
  await assertFails(comment("bob", "c2", 2))
})

test("신고는 관리자만 읽는다", async () => {
  const id = `tils~ann_${T}_bob`,
    d = db("bob")
  await assertSucceeds(
    setDoc(doc(d, "reports", id), {
      uid: "bob",
      path: `tils/ann_${T}`,
      reason: "광고",
      done: false,
      createdAt: now(),
    })
  )
  await assertFails(getDoc(doc(d, "reports", id)))
  await assertSucceeds(getDoc(doc(db("root"), "reports", id)))
})
test("스스로 관리자가 될 수 없다", () =>
  assertFails(setDoc(doc(db("ann"), "admins", "ann"), {})))

test("지난 TIL 날짜로 이번 주 양을 만들 수 없다", async () => {
  const old = addDays(W, -1)
  await admin((d) => setDoc(doc(d, "tils", `ann_${old}`), til("ann", old)))
  await assertFails(
    setDoc(
      doc(db("ann"), "sheep", `ann_${W}`),
      sheep("ann", T, { days: [old], last: old })
    )
  )
})

const big = "가".repeat(200_000)
test("태그에 거대한 글자를 넣을 수 없다", () =>
  assertFails(post("ann", T, { tags: [big] })))
test("태그에 글자가 아닌 값을 넣을 수 없다", () =>
  assertFails(post("ann", T, { tags: [{ a: 1 }] })))
test("WIL 사이트와 할 일의 모양과 길이를 검사한다", async () => {
  const save = (o: object) =>
    setDoc(doc(db("ann"), "wils", `ann_${W}`), wil("ann", W, o))
  await assertFails(save({ sites: ["https://a.com " + big] }))
  await assertFails(save({ sites: ["javascript:alert(1)"] }))
  await assertFails(save({ sites: ["https://a.com", "javascript:alert(1)"] }))
  await assertFails(save({ sites: [{ url: "https://a.com" }] }))
  await assertFails(save({ todos: ["- " + big] }))
  await assertFails(save({ todos: ["모양이 다른 할 일"] }))
  // 화면에서 허용하는 최대 개수는 저장돼야 한다
  await assertSucceeds(
    save({
      sites: Array(10).fill("https://example.com/a?b=1 " + "메".repeat(100)),
      todos: Array(20).fill("- " + "할".repeat(120)),
    })
  )
})
test("Google이 아닌 방법으로 로그인하면 아무것도 읽거나 쓸 수 없다", async () => {
  await post("ann")
  for (const p of ["anonymous", "password"]) {
    const d = env
      .authenticatedContext("bob", {
        firebase: { sign_in_provider: p },
      } as never)
      .firestore() as never
    await assertFails(getDoc(doc(d, "sheep", `ann_${W}`)))
    await assertFails(
      setDoc(doc(d, "users", "bob"), { name: "b", updatedAt: now() })
    )
  }
})
test("WIL을 지우면 달린 댓글도 함께 지울 수 있다", async () => {
  await setDoc(doc(db("ann"), "wils", `ann_${W}`), wil("ann"))
  await comment("bob", "c1", 1)
  const d = db("ann")
  await assertFails(deleteDoc(doc(d, "wils", `ann_${W}`, "comments", "c1")))
  const b = writeBatch(d)
  b.delete(doc(d, "wils", `ann_${W}`))
  b.delete(doc(d, "wils", `ann_${W}`, "comments", "c1"))
  await assertSucceeds(b.commit())
})
