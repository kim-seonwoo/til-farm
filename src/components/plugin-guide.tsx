import { Copy } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { t } from "@/lib/i18n"

const COMMANDS = [
  "/plugin marketplace add kim-seonwoo/til-farm",
  "/plugin install til-farm@til-farm",
]

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(t("복사했어요"))
  } catch {
    toast.error(t("복사하지 못했어요. 직접 선택해 복사해 주세요."))
  }
}

/** Claude Code 플러그인 안내. 필요한 사람만 펼쳐 본다. */
export function PluginGuide() {
  return (
    <details className="text-sm text-muted-foreground">
      <summary className="cursor-pointer py-2 hover:text-foreground">
        {t("Claude Code를 쓴다면 /til로 초안을 만들 수 있어요")}
      </summary>
      <div className="max-w-xl pt-2 pb-4 leading-relaxed">
        <p>
          {t(
            "Claude Code와 한 작업에서 배운 것을 정리해 쓰기 화면에 채워 줘요. 저장을 누르기 전에는 올라가지 않아요."
          )}
        </p>
        <p className="mt-3">
          {t(
            "Claude Code에 한 줄씩 따로 입력해 설치하세요. Node.js가 필요해요."
          )}
        </p>
        <ul className="mt-2 space-y-2">
          {COMMANDS.map((c) => (
            <li
              key={c}
              className="flex items-center gap-2 rounded-lg bg-muted py-1 pr-1 pl-3"
            >
              <code className="min-w-0 flex-1 text-xs text-foreground">
                {c}
              </code>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("{0} 복사", c)}
                onClick={() => copy(c)}
              >
                <Copy />
              </Button>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          {t("설치한 뒤 작업을 마치고 /til을 입력하세요. 주제를 붙여도 돼요.")}{" "}
          <code className="text-xs text-foreground">
            {t("/til 캐시가 안 지워지던 이유")}
          </code>
        </p>
      </div>
    </details>
  )
}
