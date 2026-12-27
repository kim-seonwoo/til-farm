import { spawnSync } from "node:child_process"
import { expect, test } from "vitest"
import { mergeIncoming, parseIncoming } from "../src/lib/incoming"

const run = (draft: unknown) => {
  const r = spawnSync("node", ["plugins/til-farm/server.mjs"], {
    input:
      JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name: "open_draft", arguments: draft },
      }) + "\n",
    env: { ...process.env, TIL_FARM_NO_OPEN: "1" },
    encoding: "utf8",
  })
  const { isError, content } = JSON.parse(r.stdout).result
  return { isError: !!isError, text: content[0].text as string }
}
const body = '한글, emoji 🐑, `code` & "따옴표"\n둘째 줄 </script>'

test("플러그인이 만든 주소를 웹이 그대로 읽는다", () => {
  const url = run({
    title: "제목",
    body,
    tags: ["#git", "두 단어"],
  }).text.split("\n")[1]
  expect(parseIncoming(new URL(url).hash)).toEqual({
    title: "제목",
    body,
    tags: "git 두단어",
  })
})
test("비밀값이나 잘못된 초안은 열지 않는다", () => {
  const key = "ghp_" + "a1B2".repeat(9)
  for (const bad of [
    undefined,
    { title: "t", body: "짧음" },
    { title: "", body },
    { title: "t", body: body + key },
    { title: "t", body: "x".repeat(3001) },
  ]) {
    const r = run(bad)
    expect(r.isError).toBe(true)
    expect(r.text).not.toContain("draft=")
  }
})
test("망가진 주소는 무시한다", () => {
  for (const h of ["", "#draft=", "#draft=%%%", "#draft=abcd", "#x=1"])
    expect(parseIncoming(h)).toBeNull()
})
test("이미 쓴 글은 남기고 뒤에 덧붙이며, 두 번 열어도 한 번만 넣는다", () => {
  const old = { title: "원래", body: "먼저 쓴 글", tags: "a b" }
  const add = { title: "새것", body: "덧붙일 글", tags: "b c" }
  const once = mergeIncoming(old, add)
  expect(once).toEqual({
    title: "원래",
    body: "먼저 쓴 글\n\n덧붙일 글",
    tags: "a b c",
  })
  expect(mergeIncoming(once, add)).toEqual(once)
})
