import { t } from "@/lib/i18n"
import { useState } from "react"
import { Link } from "react-router"
import { linkButton } from "@/lib/link-button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { CheerButton, Status, WeekDots } from "@/components/bits"
import { Paged, TilRow, WilCard } from "@/components/post-list"
import { Sheep } from "@/components/sheep"
import {
  getFlock,
  getMonthTils,
  getSheep,
  getWils,
  type Sheep as SheepT,
} from "@/lib/data"
import { useMe } from "@/lib/auth"
import { rareOf, sheepName } from "@/lib/sheep"
import { useLoad } from "@/lib/use-load"
import { monthLabel, today, weekLabel, weekOf } from "@/lib/week"

function Zone({
  week,
  stage,
  first,
  myUid,
  onPick,
}: {
  week: string
  stage: number
  first: Awaited<ReturnType<typeof getFlock>>
  myUid: string
  onPick: (s: SheepT) => void
}) {
  const [size, setSize] = useState(6)
  const { data } = useLoad(`zone:${week}:${stage}:${size}`, () =>
    size === 6 ? Promise.resolve(first) : getFlock(week, stage, size)
  )
  const shown = data ?? first
  return (
    <section
      className="flex grow flex-col justify-end"
      aria-label={t("{0}단계", stage)}
    >
      <ul className="flex flex-wrap items-end gap-x-2 gap-y-4">
        {shown.items.map((s) => (
          <li key={s.id}>
            <button
              className="flex flex-col items-center gap-1.5 rounded-lg px-1 pt-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              onClick={() => onPick(s)}
            >
              <Sheep
                stage={s.stage}
                week={s.week}
                uid={s.uid}
                wil={s.wil}
                size={112}
              />
              <span className="max-w-24 truncate text-xs font-medium">
                {s.uid === myUid ? t("나") : s.name}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 border-t border-pasture-line pt-2 text-xs text-foreground/70">
        {t("{0}단계 · {1}마리", stage, shown.total)}
        {shown.total > shown.items.length && (
          <button
            className="ml-2 underline underline-offset-2"
            onClick={() => setSize((n) => n + 12)}
          >
            {t("더 보기")}
          </button>
        )}
      </p>
    </section>
  )
}

function Flock({ week, mine }: { week: string; mine?: SheepT | null }) {
  const me = useMe()
  const [pick, setPick] = useState<SheepT | null>(null)
  const { data, error, reload } = useLoad(`flock:${week}`, () =>
    Promise.all([1, 2, 3, 4, 5, 6, 7].map((s) => getFlock(week, s, 6)))
  )
  // 내 양은 구역의 앞 여섯 마리에 못 들어도 항상 보여 준다
  const zones = data
    ?.filter((z) => z.total > 0)
    .map((z) =>
      mine?.stage === z.stage && !z.items.some((s) => s.id === mine.id)
        ? { ...z, items: [mine, ...z.items.slice(0, 5)] }
        : z
    )
  return (
    <div className="rounded-2xl bg-pasture p-5 sm:p-7">
      {!zones ? (
        <Status error={error} onRetry={reload} />
      ) : zones.length ? (
        <div className="flex flex-wrap items-end gap-x-8 gap-y-7">
          {zones.map((z) => (
            <Zone
              key={z.stage}
              week={week}
              stage={z.stage}
              first={z}
              myUid={me.uid}
              onPick={setPick}
            />
          ))}
        </div>
      ) : (
        <Status>{t("아직 양이 없어요. 이번 주 첫 TIL을 써 보세요.")}</Status>
      )}
      <Dialog open={!!pick} onOpenChange={(o) => !o && setPick(null)}>
        <DialogContent>
          {pick && (
            <>
              <div className="mx-auto pt-4">
                <Sheep
                  stage={pick.stage}
                  week={pick.week}
                  uid={pick.uid}
                  wil={pick.wil}
                  size={190}
                />
              </div>
              <DialogHeader className="text-center">
                <DialogTitle className="text-lg">
                  {t("{0}의 {1}", pick.name, sheepName(pick.stage, pick.week))}
                </DialogTitle>
                <DialogDescription>
                  {t(
                    "{0}단계{1}",
                    pick.stage,
                    pick.wil ? " " + t("· WIL까지 썼어요") : ""
                  )}
                </DialogDescription>
              </DialogHeader>
              <WeekDots
                week={pick.week}
                days={pick.days}
                className="justify-center"
              />
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                <CheerButton
                  key={pick.id}
                  kind="sheep"
                  id={pick.id}
                  owner={pick.uid}
                  count={pick.cheers}
                />
                <Link
                  to={`/ranch/${pick.uid}`}
                  className={linkButton({ variant: "outline", size: "lg" })}
                >
                  {t("목장 구경하기")}
                </Link>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function Home() {
  const me = useMe()
  const now = today()
  const week = weekOf(now)
  const month = now.slice(0, 7)
  const { data: mine } = useLoad(`mine:${me.uid}:${week}`, () =>
    getSheep(me.uid, week)
  )
  const wrote = !!mine?.days.includes(now)
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pt-6 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("이번 주 목장")}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {t(
              "{0} · 7일을 채우면 {1}이 돼요",
              weekLabel(week),
              rareOf(week).name
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <WeekDots week={week} days={mine?.days ?? []} />
          <Link
            to="/write"
            className={linkButton({
              size: "lg",
              variant: wrote ? "outline" : "default",
            })}
          >
            {wrote ? t("오늘 글 고치기") : t("오늘의 TIL 쓰기")}
          </Link>
        </div>
      </div>
      <Flock week={week} mine={mine} />
      <section className="mt-14">
        <h2 className="mb-4 text-xl font-bold tracking-tight">
          {t("WIL 게시판")}
        </h2>
        <Paged
          id="wils"
          load={getWils}
          row={(w) => <WilCard key={w.id} wil={w} />}
          empty={t("아직 올라온 WIL이 없어요.")}
          className="grid gap-4 md:grid-cols-2"
        />
      </section>
      <section className="mt-14">
        <h2 className="mb-2 text-xl font-bold tracking-tight">
          {t("{0}의 TIL", monthLabel(now))}
        </h2>
        <Paged
          id={`tils:${month}`}
          load={(a) => getMonthTils(month, a)}
          row={(t) => <TilRow key={t.id} til={t} />}
          empty={t("이번 달에 올라온 TIL이 없어요.")}
          className="-mx-3 divide-y"
        />
      </section>
    </>
  )
}
