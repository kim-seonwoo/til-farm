import Markdown from "react-markdown"
import { cn } from "cn"

/** 이미지는 막는다. 남이 올린 외부 이미지가 방문자를 추적할 수 있기 때문이다. */
export function Md({
  children,
  className,
}: {
  children: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "prose max-w-none break-words prose-stone prose-a:text-primary",
        className
      )}
    >
      <Markdown
        disallowedElements={["img"]}
        components={{
          a: ({ href, children: c }) => (
            <a href={href} target="_blank" rel="noopener noreferrer nofollow">
              {c}
            </a>
          ),
        }}
      >
        {children}
      </Markdown>
    </div>
  )
}
