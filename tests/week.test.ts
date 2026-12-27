import { expect, test } from "vitest"
import { streak, today, weekOf } from "../src/lib/week"

test("한국 시간 일요일 자정에 주가 바뀐다", () => {
  expect(weekOf(today(Date.parse("2026-12-27T14:59:59Z")))).toBe("2026-12-21")
  expect(weekOf(today(Date.parse("2026-12-27T15:00:00Z")))).toBe("2026-12-28")
})
test("해가 바뀌는 주도 월요일로 묶인다", () => {
  expect(weekOf("2027-01-03")).toBe("2026-12-28")
})
test("연속 기록", () => {
  const d = ["2026-12-24", "2026-12-25", "2026-12-26"]
  expect(streak(d, "2026-12-26")).toBe(3)
  expect(streak(d, "2026-12-27")).toBe(3)
  expect(streak(d, "2026-12-28")).toBe(0)
})
