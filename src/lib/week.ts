// 날짜 계산. 모든 날짜는 한국 시간 기준 'YYYY-MM-DD' 문자열이고, 주는 그 주 월요일 날짜다.
const DAY = 86_400_000
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const ms = (date: string) => Date.parse(date + "T00:00:00Z")

export const today = (now = Date.now()) => iso(now + 9 * 3_600_000)
export const addDays = (date: string, n: number) => iso(ms(date) + n * DAY)
export const weekOf = (date: string) =>
  addDays(date, -((new Date(ms(date)).getUTCDay() + 6) % 7))
export const weekDays = (week: string) =>
  Array.from({ length: 7 }, (_, i) => addDays(week, i))
export const dayName = (date: string) =>
  "일월화수목금토"[new Date(ms(date)).getUTCDay()]
export const monthLabel = (date: string) => `${+date.slice(5, 7)}월`
export const shortDate = (date: string) =>
  `${+date.slice(5, 7)}월 ${+date.slice(8, 10)}일`
export const weekLabel = (week: string) =>
  `${shortDate(week)} ~ ${shortDate(addDays(week, 6))}`

/** 이어서 쓴 날 수. 오늘 아직 안 썼으면 어제까지의 기록을 유지한다. */
export function streak(dates: Iterable<string>, now = today()) {
  const set = new Set(dates)
  let d = set.has(now) ? now : addDays(now, -1)
  let n = 0
  while (set.has(d)) {
    n++
    d = addDays(d, -1)
  }
  return n
}
