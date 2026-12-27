import { t } from "@/lib/i18n"
import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { toast } from "sonner"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { linkButton } from "@/lib/link-button"
import { Textarea } from "@/components/ui/textarea"
import { CheerButton, Confirm, ReportButton, Status } from "@/components/bits"
import { Md } from "@/components/markdown"
import { TilRow } from "@/components/post-list"
import { Sheep } from "@/components/sheep"
import { useMe } from "@/lib/auth"
import {
  addComment,
  deleteComment,
  deleteWil,
  getComments,
  getSheep,
  getWeekTils,
  getWil,
  safeUrl,
  type Wil,
} from "@/lib/data"
import { useLoad } from "@/lib/use-load"
import { addDays, today, weekLabel, weekOf } from "@/lib/week"

function Comments({ wil }: { wil: Wil }) {
  const me = useMe()
  const { data, error, reload } = useLoad(`comments:${wil.id}`, () =>
    getComments(wil.id)
  )
  const [text, setText] = useState("")
  const [busy, setBusy] = useState(false)
  const open = wil.visibility === "public" && !wil.hidden
  async function send() {
    setBusy(true)
    try {
      await addComment(me, wil.id, text.trim())
      setText("")
      reload()
    } catch {
      toast.error(t("댓글을 남기지 못했어요. 다시 시도해 주세요."))
    }
    setBusy(false)
  }
  return (
    <section className="mt-12">
      <h2 className="text-lg font-semibold">
        {t("댓글 {0}", data?.length ?? "")}
      </h2>
      {!data ? (
        <Status error={error} onRetry={reload} />
      ) : (
        <ul className="mt-2 divide-y">
          {data.map((c) => (
            <li key={c.id} className="flex items-start gap-3 py-4">
              <div className="min-w-0 flex-1">
                <Link
                  to={`/ranch/${c.uid}`}
                  className="text-sm font-semibold hover:underline"
                >
                  {c.name}
                </Link>
                <p className="mt-1 break-words whitespace-pre-wrap">{c.body}</p>
              </div>
              {c.uid === me.uid ? (
                <Confirm
                  trigger={t("지우기")}
                  title={t("댓글을 지울까요?")}
                  text={t("되돌릴 수 없어요.")}
                  action={t("지우기")}
                  onConfirm={async () => {
                    await deleteComment(wil.id, c.id)
                    reload()
                  }}
                />
              ) : (
                <ReportButton path={`wils/${wil.id}/comments/${c.id}`} />
              )}
            </li>
          ))}
        </ul>
      )}
      {open ? (
        <div className="mt-4">
          <Textarea
            aria-label={t("댓글")}
            className="text-base"
            maxLength={500}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("읽고 든 생각을 남겨 보세요")}
          />
          <div className="mt-2 text-right">
            <Button size="lg" disabled={busy || !text.trim()} onClick={send}>
              {t("댓글 남기기")}
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          {t("공개된 WIL에만 댓글을 남길 수 있어요.")}
        </p>
      )}
    </section>
  )
}

export default function WilPage() {
  const { id = "" } = useParams()
  const me = useMe()
  const nav = useNavigate()
  const { data, error, reload } = useLoad(`wilpage:${id}`, async () => {
    const wil = await getWil(id)
    if (!wil) return null
    const [sheep, tils] = await Promise.all([
      getSheep(wil.uid, wil.week),
      getWeekTils(wil.uid, wil.week, wil.uid === me.uid),
    ])
    return { wil, sheep, tils }
  })
  if (data === undefined) return <Status error={error} onRetry={reload} />
  if (!data) return <Status>{t("글이 없거나 볼 수 없는 글이에요.")}</Status>
  const { wil, sheep, tils } = data
  const own = wil.uid === me.uid
  const editable = wil.week >= addDays(weekOf(today()), -7)
  return (
    <article className="mx-auto max-w-2xl pt-8">
      {wil.hidden && (
        <p className="mb-5 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {t("관리자가 숨긴 글이에요. 다른 사람에게는 보이지 않아요.")}
        </p>
      )}
      <header className="flex items-end justify-between gap-6">
        <div>
          <p className="text-sm text-muted-foreground">
            {weekLabel(wil.week)}
            {wil.visibility === "private" && " " + t("· 나만 보기")}
          </p>
          <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight">
            <Link to={`/ranch/${wil.uid}`} className="hover:underline">
              {wil.name}
            </Link>
            {t("의 한 주")}
          </h1>
        </div>
        {sheep && sheep.stage > 0 && (
          <Sheep
            stage={sheep.stage}
            week={sheep.week}
            uid={sheep.uid}
            wil={sheep.wil}
            size={132}
          />
        )}
      </header>
      <h2 className="mt-9 text-lg font-semibold">{t("배운 것")}</h2>
      <Md className="mt-3">{wil.learned}</Md>
      {wil.sites.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-semibold">{t("공유할 사이트")}</h2>
          <ul className="mt-2 divide-y">
            {wil.sites.map((s, i) => {
              const url = safeUrl(s.url)
              return (
                url && (
                  <li key={i}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="block py-3 hover:underline"
                    >
                      <span className="font-medium">
                        {s.note || new URL(url).hostname}
                      </span>
                      <span className="block truncate text-sm text-muted-foreground">
                        {url}
                      </span>
                    </a>
                  </li>
                )
              )
            })}
          </ul>
        </>
      )}
      {wil.todos.length > 0 && (
        <>
          <h2 className="mt-10 text-lg font-semibold">
            {t("다음 주에 할 일")}
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-primary">
            {wil.todos.map((t, i) => (
              <li
                key={i}
                className={cn(t.done && "text-muted-foreground line-through")}
              >
                {t.text}
              </li>
            ))}
          </ul>
        </>
      )}
      <h2 className="mt-10 text-lg font-semibold">
        {t("이 주의 TIL {0}개", tils.length)}
      </h2>
      {tils.length ? (
        <ul className="-mx-3 mt-1 divide-y">
          {tils.map((t) => (
            <TilRow key={t.id} til={t} showName={false} />
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">
          {t("볼 수 있는 TIL이 없어요.")}
        </p>
      )}
      <footer className="mt-10 flex flex-wrap items-center gap-2 border-t pt-5">
        <CheerButton
          kind="wils"
          id={wil.id}
          owner={wil.uid}
          count={wil.cheers}
        />
        <span className="flex-1" />
        {own ? (
          <>
            {editable && (
              <Link
                to={`/write?tab=wil&week=${wil.week}`}
                className={linkButton({ variant: "ghost", size: "sm" })}
              >
                {t("고치기")}
              </Link>
            )}
            {!wil.hidden && (
              <Confirm
                trigger={t("지우기")}
                title={t("이 WIL을 지울까요?")}
                text={t("양의 장식도 함께 사라져요. 되돌릴 수 없어요.")}
                action={t("지우기")}
                onConfirm={async () => {
                  await deleteWil(wil)
                  nav("/", { replace: true })
                }}
              />
            )}
          </>
        ) : (
          <ReportButton path={`wils/${wil.id}`} />
        )}
      </footer>
      <Comments wil={wil} />
    </article>
  )
}
