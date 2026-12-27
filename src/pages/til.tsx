import { t } from "@/lib/i18n"
import { Link, useNavigate, useParams } from "react-router"
import { linkButton } from "@/lib/link-button"
import { CheerButton, Confirm, ReportButton, Status } from "@/components/bits"
import { Md } from "@/components/markdown"
import { useMe } from "@/lib/auth"
import { deleteTil, getTil } from "@/lib/data"
import { useLoad } from "@/lib/use-load"
import { dayName, shortDate, today, weekOf } from "@/lib/week"

export default function TilPage() {
  const { id = "" } = useParams()
  const me = useMe()
  const nav = useNavigate()
  const { data: til, error, reload } = useLoad(`til:${id}`, () => getTil(id))
  if (til === undefined) return <Status error={error} onRetry={reload} />
  if (!til) return <Status>{t("글이 없거나 볼 수 없는 글이에요.")}</Status>
  const own = til.uid === me.uid
  const thisWeek = weekOf(today())
  return (
    <article className="mx-auto max-w-2xl pt-8">
      {til.hidden && (
        <p className="mb-5 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {t("관리자가 숨긴 글이에요. 다른 사람에게는 보이지 않아요.")}
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        <Link
          className="font-medium text-foreground hover:underline"
          to={`/ranch/${til.uid}`}
        >
          {til.name}
        </Link>{" "}
        {t(
          "· {0} {1}요일{2}",
          shortDate(til.date),
          dayName(til.date),
          til.visibility === "private" && " " + t("· 나만 보기")
        )}
      </p>
      <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight">
        {til.title}
      </h1>
      {til.tags.length > 0 && (
        <p className="mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground">
          {til.tags.map((t) => (
            <span key={t}>#{t}</span>
          ))}
        </p>
      )}
      <Md className="mt-8">{til.body}</Md>
      <footer className="mt-12 flex flex-wrap items-center gap-2 border-t pt-5">
        <CheerButton
          kind="tils"
          id={til.id}
          owner={til.uid}
          count={til.cheers}
        />
        <span className="flex-1" />
        {own ? (
          <>
            {til.week === thisWeek && (
              <Link
                to={`/write?date=${til.date}`}
                className={linkButton({ variant: "ghost", size: "sm" })}
              >
                {t("고치기")}
              </Link>
            )}
            {!til.hidden && (
              <Confirm
                trigger={t("지우기")}
                title={t("이 TIL을 지울까요?")}
                text={
                  til.week === thisWeek
                    ? t(
                        "이번 주 글이라 양도 한 단계 작아져요. 되돌릴 수 없어요."
                      )
                    : t("지난주 양은 그대로 남아요. 되돌릴 수 없어요.")
                }
                action={t("지우기")}
                onConfirm={async () => {
                  await deleteTil(til, thisWeek)
                  nav("/", { replace: true })
                }}
              />
            )}
          </>
        ) : (
          <ReportButton path={`tils/${til.id}`} />
        )}
      </footer>
    </article>
  )
}
