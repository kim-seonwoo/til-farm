import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type Query,
  type QueryConstraint,
  type QueryDocumentSnapshot,
  type Timestamp,
} from "firebase/firestore"
import { db } from "./firebase"
import { weekOf } from "./week"

export type Visibility = "public" | "private"
export type Kind = "sheep" | "tils" | "wils"
export type Me = { uid: string; name: string; admin: boolean }
export type Til = {
  id: string
  uid: string
  name: string
  date: string
  week: string
  month: string
  title: string
  body: string
  tags: string[]
  visibility: Visibility
  hidden: boolean
  cheers: number
}
export type Sheep = {
  id: string
  uid: string
  name: string
  week: string
  days: string[]
  stage: number
  wil: boolean
  cheers: number
}
export type Site = { url: string; note: string }
export type Todo = { text: string; done: boolean }
export type Wil = {
  id: string
  uid: string
  name: string
  week: string
  learned: string
  sites: Site[]
  todos: Todo[]
  visibility: Visibility
  hidden: boolean
  cheers: number
  comments: number
}
export type Comment = {
  id: string
  uid: string
  name: string
  body: string
  hidden: boolean
  createdAt: Timestamp | null
}
export type Report = {
  id: string
  path: string
  reason: string
  createdAt: Timestamp | null
}
export type Page<T> = { items: T[]; next: QueryDocumentSnapshot | null }

const s = (v: unknown) => (typeof v === "string" ? v : "")
/** http(s) 주소만 링크로 연다. javascript: 같은 주소는 버린다. */
export function safeUrl(v: string) {
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : "https://" + v)
    return /^https?:$/.test(u.protocol) && u.href.length <= 2000 ? u.href : null
  } catch {
    return null
  }
}
// 저장할 때는 한 줄 글자로 바꾼다. 보안 규칙이 모양과 길이를 검사할 수 있게 하기 위해서다.
const oneLine = (v: string) => v.replace(/\s+/g, " ").trim()
export const packSites = (l: Site[]) =>
  l.map((x) => `${x.url} ${oneLine(x.note)}`.trim())
export const packTodos = (l: Todo[]) =>
  l.map((x) => `${x.done ? "x" : "-"} ${oneLine(x.text)}`)
const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x) => typeof x === "string") : []
function toWil(id: string, d: DocumentData): Wil {
  return {
    ...(d as Wil),
    id,
    sites: strings(d.sites).map((x) => {
      const [url, ...note] = x.split(" ")
      return { url, note: note.join(" ") }
    }),
    todos: strings(d.todos).map((x) => ({
      text: x.slice(2),
      done: x.startsWith("x"),
    })),
  }
}
function toTil(id: string, d: DocumentData): Til {
  return {
    ...(d as Til),
    id,
    tags: Array.isArray(d.tags)
      ? d.tags.filter((t) => typeof t === "string")
      : [],
  }
}
const toSheep = (id: string, d: DocumentData) => ({ ...(d as Sheep), id })

async function list<T>(q: Query, map: (id: string, d: DocumentData) => T) {
  return (await getDocs(q)).docs.map((x) => map(x.id, x.data()))
}
async function page<T>(
  q: (c: QueryConstraint[]) => Query,
  map: (id: string, d: DocumentData) => T,
  size: number,
  after?: QueryDocumentSnapshot | null
): Promise<Page<T>> {
  const snap = await getDocs(
    q([...(after ? [startAfter(after)] : []), limit(size + 1)])
  )
  const docs = snap.docs.slice(0, size)
  return {
    items: docs.map((x) => map(x.id, x.data())),
    next: snap.docs.length > size ? docs[size - 1] : null,
  }
}
/** 없는 글과 볼 수 없는 글은 규칙에서 똑같이 거부되므로 둘 다 null이다. */
async function readPost<T>(
  kind: Kind,
  id: string,
  map: (id: string, d: DocumentData) => T
) {
  try {
    const d = await getDoc(doc(db, kind, id))
    return d.exists() ? map(d.id, d.data()) : null
  } catch (e) {
    if ((e as { code?: string }).code === "permission-denied") return null
    throw e
  }
}
const visible = [
  where("visibility", "==", "public"),
  where("hidden", "==", false),
]
const mine = (own: boolean) => (own ? [] : visible)

export async function getProfile(uid: string) {
  const d = await getDoc(doc(db, "users", uid))
  return d.exists() ? s(d.data().name) : null
}
export const saveProfile = (uid: string, name: string) =>
  setDoc(doc(db, "users", uid), { name, updatedAt: serverTimestamp() })
export const isAdmin = async (uid: string) =>
  (await getDoc(doc(db, "admins", uid))).exists()

// ── 목장
export async function getFlock(week: string, stage: number, size: number) {
  const q = query(
    collection(db, "sheep"),
    where("week", "==", week),
    where("stage", "==", stage)
  )
  const [items, count] = await Promise.all([
    list(query(q, orderBy("updatedAt", "desc"), limit(size)), toSheep),
    getCountFromServer(q),
  ])
  return { stage, items, total: count.data().count }
}
export async function getSheep(uid: string, week: string) {
  const d = await getDoc(doc(db, "sheep", `${uid}_${week}`))
  return d.exists() ? toSheep(d.id, d.data()) : null
}
export const getRanch = (uid: string) =>
  list(
    query(
      collection(db, "sheep"),
      where("uid", "==", uid),
      orderBy("week", "desc"),
      limit(60)
    ),
    toSheep
  )

// ── TIL
export const getMonthTils = (
  month: string,
  after?: QueryDocumentSnapshot | null
) =>
  page(
    (c) =>
      query(
        collection(db, "tils"),
        where("month", "==", month),
        ...visible,
        orderBy("createdAt", "desc"),
        ...c
      ),
    toTil,
    10,
    after
  )
export const getUserTils = (
  uid: string,
  own: boolean,
  after?: QueryDocumentSnapshot | null
) =>
  page(
    (c) =>
      query(
        collection(db, "tils"),
        where("uid", "==", uid),
        ...mine(own),
        orderBy("date", "desc"),
        ...c
      ),
    toTil,
    10,
    after
  )
export const getWeekTils = (uid: string, week: string, own: boolean) =>
  list(
    query(
      collection(db, "tils"),
      where("uid", "==", uid),
      where("week", "==", week),
      ...mine(own),
      orderBy("date", "asc")
    ),
    toTil
  )
export const getTil = (id: string) => readPost("tils", id, toTil)
export type TilDraft = Pick<Til, "title" | "body" | "tags" | "visibility">

/** 새 글은 양과 한 묶음으로 저장한다. 자란 뒤의 단계를 돌려준다. */
export async function createTil(me: Me, date: string, draft: TilDraft) {
  const week = weekOf(date)
  const [old, wil] = await Promise.all([
    getSheep(me.uid, week),
    getWil(`${me.uid}_${week}`),
  ])
  const b = writeBatch(db)
  const at = serverTimestamp()
  b.set(doc(db, "tils", `${me.uid}_${date}`), {
    uid: me.uid,
    name: me.name,
    date,
    week,
    month: date.slice(0, 7),
    ...draft,
    hidden: false,
    cheers: 0,
    createdAt: at,
    updatedAt: at,
  })
  const ref = doc(db, "sheep", `${me.uid}_${week}`)
  const days = [...(old?.days ?? []), date]
  if (old)
    b.update(ref, { days, last: date, stage: days.length, updatedAt: at })
  else
    b.set(ref, {
      uid: me.uid,
      name: me.name,
      week,
      days,
      last: date,
      stage: 1,
      wil: !!wil,
      cheers: 0,
      updatedAt: at,
    })
  await b.commit()
  return days.length
}
export const updateTil = (id: string, draft: TilDraft) =>
  updateDoc(doc(db, "tils", id), { ...draft, updatedAt: serverTimestamp() })

export async function deleteTil(til: Til, thisWeek: string) {
  const b = writeBatch(db)
  b.delete(doc(db, "tils", til.id))
  // 지난주의 단계는 확정이라 그대로 둔다
  if (til.week === thisWeek) {
    const sheep = await getSheep(til.uid, til.week)
    const days = (sheep?.days ?? []).filter((d) => d !== til.date)
    b.update(doc(db, "sheep", `${til.uid}_${til.week}`), {
      days,
      last: til.date,
      stage: days.length,
      updatedAt: serverTimestamp(),
    })
  }
  await b.commit()
}

// ── WIL
export const getWils = (after?: QueryDocumentSnapshot | null) =>
  page(
    (c) =>
      query(
        collection(db, "wils"),
        ...visible,
        orderBy("createdAt", "desc"),
        ...c
      ),
    toWil,
    6,
    after
  )
export const getUserWils = (uid: string, own: boolean) =>
  list(
    query(
      collection(db, "wils"),
      where("uid", "==", uid),
      ...mine(own),
      orderBy("week", "desc"),
      limit(60)
    ),
    toWil
  )
export const getWil = (id: string) => readPost("wils", id, toWil)
export type WilDraft = Pick<Wil, "learned" | "sites" | "todos" | "visibility">

export async function saveWil(
  me: Me,
  week: string,
  input: WilDraft,
  exists: boolean
) {
  const draft = {
    ...input,
    sites: packSites(input.sites),
    todos: packTodos(input.todos),
  }
  const id = `${me.uid}_${week}`
  const at = serverTimestamp()
  if (exists) return updateDoc(doc(db, "wils", id), { ...draft, updatedAt: at })
  const sheep = await getSheep(me.uid, week)
  const b = writeBatch(db)
  b.set(doc(db, "wils", id), {
    uid: me.uid,
    name: me.name,
    week,
    ...draft,
    hidden: false,
    cheers: 0,
    comments: 0,
    lastComment: "",
    createdAt: at,
    updatedAt: at,
  })
  if (sheep) b.update(doc(db, "sheep", id), { wil: true, updatedAt: at })
  await b.commit()
}
export const saveTodos = (id: string, todos: Todo[]) =>
  updateDoc(doc(db, "wils", id), {
    todos: packTodos(todos),
    updatedAt: serverTimestamp(),
  })
export async function deleteWil(wil: Wil) {
  const b = writeBatch(db)
  b.delete(doc(db, "wils", wil.id))
  // 글만 지우면 댓글이 남으므로 함께 지운다
  for (const c of await getComments(wil.id))
    b.delete(doc(db, "wils", wil.id, "comments", c.id))
  if (await getSheep(wil.uid, wil.week))
    b.update(doc(db, "sheep", wil.id), {
      wil: false,
      updatedAt: serverTimestamp(),
    })
  await b.commit()
}

// ── 건초, 댓글, 신고
const cheerRef = (kind: Kind, id: string, uid: string) =>
  doc(db, "cheers", `${kind}_${id}_${uid}`)
export const hasCheered = async (kind: Kind, id: string, uid: string) =>
  (await getDoc(cheerRef(kind, id, uid))).exists()
export async function cheer(
  kind: Kind,
  id: string,
  uid: string,
  retry = true
): Promise<number> {
  const target = doc(db, kind, id)
  const n = ((await getDoc(target)).data()?.cheers ?? 0) + 1
  const b = writeBatch(db)
  b.set(cheerRef(kind, id, uid), {
    uid,
    kind,
    target: id,
    createdAt: serverTimestamp(),
  })
  b.update(target, { cheers: n })
  try {
    await b.commit()
    return n
  } catch (e) {
    // 다른 사람과 동시에 누르면 수가 어긋나 거부된다. 한 번만 다시 센다.
    if (retry && !(await hasCheered(kind, id, uid)))
      return cheer(kind, id, uid, false)
    throw e
  }
}
export const getComments = (wil: string) =>
  list(
    query(
      collection(db, "wils", wil, "comments"),
      where("hidden", "==", false),
      orderBy("createdAt", "asc"),
      limit(200)
    ),
    (id, d) => ({ ...(d as Comment), id })
  )
async function countComment(
  wil: string,
  id: string,
  diff: 1 | -1,
  write: (b: ReturnType<typeof writeBatch>) => void,
  retry = true
): Promise<void> {
  const ref = doc(db, "wils", wil)
  const n = (await getDoc(ref)).data()?.comments ?? 0
  const b = writeBatch(db)
  write(b)
  b.update(ref, { comments: n + diff, lastComment: id })
  try {
    await b.commit()
  } catch (e) {
    if (!retry) throw e
    await countComment(wil, id, diff, write, false)
  }
}
export function addComment(me: Me, wil: string, body: string) {
  const ref = doc(collection(db, "wils", wil, "comments"))
  return countComment(wil, ref.id, 1, (b) =>
    b.set(ref, {
      uid: me.uid,
      name: me.name,
      body,
      hidden: false,
      createdAt: serverTimestamp(),
    })
  )
}
export const deleteComment = (wil: string, id: string) =>
  countComment(wil, id, -1, (b) =>
    b.delete(doc(db, "wils", wil, "comments", id))
  )

export const report = (uid: string, path: string, reason: string) =>
  setDoc(doc(db, "reports", `${path.replaceAll("/", "~")}_${uid}`), {
    uid,
    path,
    reason,
    done: false,
    createdAt: serverTimestamp(),
  })
export const getReports = () =>
  list(
    query(
      collection(db, "reports"),
      where("done", "==", false),
      orderBy("createdAt", "desc"),
      limit(50)
    ),
    (id, d) => ({ ...(d as Report), id })
  )
export async function getReported(path: string) {
  const d = await getDoc(doc(db, path))
  return d.exists() ? d.data() : null
}
export const setHidden = (path: string, hidden: boolean) =>
  updateDoc(doc(db, path), { hidden })
export const closeReport = (id: string) =>
  updateDoc(doc(db, "reports", id), { done: true })
