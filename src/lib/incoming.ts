/** 플러그인이 주소의 # 뒤에 담아 보낸 TIL 초안. 이 부분은 서버로 전송되지 않는다. */
export type Incoming = { title: string; body: string; tags: string }

/** 누구나 만들 수 있는 주소이므로 글자만 받고 길이를 자른다. 저장은 사용자가 직접 눌러야 한다. */
export function parseIncoming(hash: string): Incoming | null {
  const raw = hash.match(/^#draft=([\w-]{1,40000})$/)?.[1]
  if (!raw) return null
  try {
    const bin = atob(raw.replace(/-/g, "+").replace(/_/g, "/"))
    const d = JSON.parse(
      new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
    )
    const text = (v: unknown, max: number) =>
      typeof v === "string" ? v.trim().slice(0, max) : ""
    const body = text(d?.body, 10_000)
    if (!body) return null
    const tags = (Array.isArray(d.tags) ? d.tags : [])
      .slice(0, 5)
      .map((v: unknown) => text(v, 20))
    return { title: text(d.title, 80), body, tags: tags.join(" ").trim() }
  } catch {
    return null
  }
}

/** 이미 쓴 글이 있으면 지우지 않고 뒤에 덧붙인다. */
export function mergeIncoming<T extends Incoming>(old: T, add: Incoming): T {
  if (old.body.includes(add.body)) return old
  const tags = `${old.tags} ${add.tags}`.split(/\s+/).filter(Boolean)
  return {
    ...old,
    title: old.title.trim() ? old.title : add.title,
    body: old.body.trim() ? `${old.body.trimEnd()}\n\n${add.body}` : add.body,
    tags: [...new Set(tags)].slice(0, 5).join(" "),
  }
}
