import { t } from "@/lib/i18n"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Status } from "@/components/bits"
import { useMe } from "@/lib/auth"
import {
  closeReport,
  getReported,
  getReports,
  setHidden,
  type Report,
} from "@/lib/data"
import { useLoad } from "@/lib/use-load"

function Item({ r, onDone }: { r: Report; onDone: () => void }) {
  const { data, error, reload } = useLoad(`reported:${r.path}`, () =>
    getReported(r.path)
  )
  const act = (f: () => Promise<unknown>, after: () => void) => async () => {
    try {
      await f()
      after()
    } catch {
      toast.error(t("처리하지 못했어요."))
    }
  }
  if (data === undefined)
    return (
      <li>
        <Status error={error} onRetry={reload} />
      </li>
    )
  return (
    <li className="py-6">
      <p className="text-sm text-muted-foreground">{t("신고 이유")}</p>
      <p className="font-medium">{r.reason}</p>
      {data ? (
        <div className="mt-3 rounded-lg bg-muted p-4 text-sm">
          <p className="font-semibold">
            {data.name}
            {data.title && ` · ${data.title}`}
            {data.hidden && " " + t("· 숨김")}
          </p>
          <p className="mt-1 max-h-40 overflow-auto whitespace-pre-wrap">
            {data.body ?? data.learned}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          {t("이미 지워진 글이에요.")}
        </p>
      )}
      <div className="mt-3 flex gap-2">
        {data && (
          <Button
            variant={data.hidden ? "outline" : "destructive"}
            size="lg"
            onClick={act(() => setHidden(r.path, !data.hidden), reload)}
          >
            {data.hidden ? t("다시 보이기") : t("숨기기")}
          </Button>
        )}
        <Button
          variant="outline"
          size="lg"
          onClick={act(() => closeReport(r.id), onDone)}
        >
          {t("처리 완료")}
        </Button>
      </div>
    </li>
  )
}

export default function Admin() {
  const me = useMe()
  const { data, error, reload } = useLoad("reports", () =>
    me.admin ? getReports() : Promise.resolve([])
  )
  if (!me.admin) return <Status>{t("관리자만 볼 수 있어요.")}</Status>
  return (
    <div className="mx-auto max-w-2xl pt-6">
      <h1 className="text-2xl font-bold tracking-tight">{t("신고 관리")}</h1>
      {!data ? (
        <Status error={error} onRetry={reload} />
      ) : data.length ? (
        <ul className="mt-4 divide-y">
          {data.map((r) => (
            <Item key={r.id} r={r} onDone={reload} />
          ))}
        </ul>
      ) : (
        <Status>{t("처리할 신고가 없어요.")}</Status>
      )}
    </div>
  )
}
