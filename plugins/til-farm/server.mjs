// A tiny MCP server (stdio, no dependencies) with one tool: open a TIL draft in the browser.
// The draft travels after "#" in the link, which browsers never send to a server.
import { spawn } from "node:child_process"
import { createInterface } from "node:readline"

const SITE = process.env.TIL_FARM_URL ?? "https://til-farm.web.app"

// A last safety net for well-known key formats. It does not replace the user's own check.
const SECRETS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b(AKIA|ASIA)[0-9A-Z]{16}\b/,
  /\bAIza[0-9A-Za-z_-]{35}/,
  /\bgh[pousr]_[0-9A-Za-z]{30,}/,
  /\bgithub_pat_[0-9A-Za-z_]{30,}/,
  /\bxox[abprs]-[0-9A-Za-z-]{10,}/,
  /\bsk-[0-9A-Za-z_-]{20,}/,
  /\beyJ[0-9A-Za-z_-]{10,}\.eyJ[0-9A-Za-z_-]{10,}\./,
]

const TOOL = {
  name: "open_draft",
  description:
    "Open a TIL draft in the user's browser on TIL Farm. Nothing is saved until the user presses save there.",
  inputSchema: {
    type: "object",
    properties: {
      title: {
        type: "string",
        description: "The lesson in one line, 1 to 80 characters",
      },
      body: { type: "string", description: "Markdown, 10 to 3000 characters" },
      tags: {
        type: "array",
        items: { type: "string" },
        description: "Up to 5 single words, without #",
      },
    },
    required: ["title", "body"],
  },
}

function link(input) {
  const text = (v) => (typeof v === "string" ? v.trim() : "")
  const title = text(input?.title)
  const body = text(input?.body)
  const tags = (Array.isArray(input?.tags) ? input.tags : [])
    .map((t) =>
      text(t)
        .replace(/[\s,#]+/g, "")
        .slice(0, 20)
    )
    .filter(Boolean)
    .slice(0, 5)
  if (!title || title.length > 80)
    throw new Error("title must be 1 to 80 characters.")
  if (body.length < 10 || body.length > 3000)
    throw new Error("body must be 10 to 3000 characters.")
  if (SECRETS.some((re) => re.test([title, body, ...tags].join("\n"))))
    throw new Error(
      "The draft looks like it contains a secret (key or token). Remove it and try again."
    )
  const data = Buffer.from(JSON.stringify({ title, body, tags })).toString(
    "base64url"
  )
  return `${SITE}/write#draft=${data}`
}

function open(url) {
  const shown = `Could not open the browser. Give the user this link to see the draft (not saved yet):\n${url}`
  const opened = "Opened the draft in the browser. It is not saved yet."
  if (process.env.TIL_FARM_NO_OPEN) return Promise.resolve(shown)
  const [cmd, ...args] =
    process.platform === "darwin"
      ? ["open", url]
      : process.platform === "win32"
        ? ["rundll32", "url.dll,FileProtocolHandler", url]
        : ["xdg-open", url]
  return new Promise((done) => {
    const child = spawn(cmd, args, { stdio: "ignore", detached: true })
    child.on("error", () => done(shown))
    child.on("exit", (code) => done(code ? shown : opened))
    // xdg-open can stay alive as long as the browser does
    setTimeout(() => done(opened), 4000)
    child.unref()
  })
}

async function handle({ method, params }) {
  if (method === "initialize")
    return {
      protocolVersion: params?.protocolVersion ?? "2025-06-18",
      capabilities: { tools: {} },
      serverInfo: { name: "til-farm", version: "0.1.0" },
    }
  if (method === "ping") return {}
  if (method === "tools/list") return { tools: [TOOL] }
  if (method === "tools/call" && params?.name === TOOL.name) {
    try {
      return {
        content: [{ type: "text", text: await open(link(params.arguments)) }],
      }
    } catch (e) {
      return { isError: true, content: [{ type: "text", text: e.message }] }
    }
  }
  throw new Error(`Unknown method: ${method}`)
}

createInterface({ input: process.stdin }).on("line", async (line) => {
  let message
  try {
    message = JSON.parse(line)
  } catch {
    return
  }
  if (message.id === undefined) return
  const reply = { jsonrpc: "2.0", id: message.id }
  try {
    reply.result = await handle(message)
  } catch (e) {
    reply.error = { code: -32601, message: e.message }
  }
  process.stdout.write(JSON.stringify(reply) + "\n")
})
