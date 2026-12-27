import { t } from "./i18n.ts"
import type { Sheep } from "./data"

export const RARE = [
  { id: "pink", name: t("딸기우유 양") },
  { id: "mint", name: t("민트 양") },
  { id: "lavender", name: t("라벤더 양") },
  { id: "cocoa", name: t("코코아 양") },
] as const
export const STAGES = [
  "",
  t("털뭉치"),
  t("아기 양"),
  t("아장아장 양"),
  t("어린 양"),
  t("뿔난 양"),
  t("폭신한 양"),
  t("완성된 양"),
]
export const DECOS = ["flower", "bow", "leaf", "berry"] as const

const weekNo = (week: string) =>
  Math.floor(Date.parse(week + "T00:00:00Z") / 604_800_000)
/** 희귀 양은 뽑기가 아니라 주마다 정해져 있다. */
export const rareOf = (week: string) => RARE[weekNo(week) % RARE.length]
export function decoOf(sheep: Pick<Sheep, "uid" | "week">) {
  const h = [...sheep.uid].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  return DECOS[(h + weekNo(sheep.week)) % DECOS.length]
}
export const sheepName = (stage: number, week: string) =>
  stage >= 7 ? rareOf(week).name : STAGES[stage]
