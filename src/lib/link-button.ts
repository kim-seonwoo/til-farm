import { cn } from "cn"
import { buttonVariants } from "@/components/ui/button"

/** 버튼 모양의 링크. 겹치는 클래스를 cn으로 정리한다. */
export const linkButton = (o: Parameters<typeof buttonVariants>[0]) =>
  cn(buttonVariants(o))
