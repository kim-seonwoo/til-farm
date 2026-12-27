---
name: til
description: Draft a TIL (Today I Learned) from this session and open it in TIL Farm for the user to review and save. Use only when the user asks to write, record or post a TIL ("TIL 써줘", "오늘 배운 거 정리해줘", "write my TIL").
argument-hint: "[topic]"
allowed-tools: mcp__plugin_til-farm_draft__open_draft
---

Turn what the user learned in this conversation into one short TIL draft, then open it in their browser. The user reviews and saves it there.

Topic from the user, if any: $ARGUMENTS

## 1. Pick what was learned

- Use only this conversation. Do not read files, git history or other sessions to find material.
- Choose the one thing most worth remembering: a cause that was found, a wrong assumption that got corrected, a behaviour of a tool that was surprising. A list of finished tasks is not a TIL.
- Follow the topic if one was given. If the user stated the lesson themselves, build on their words.
- Never invent a lesson. If the conversation holds nothing learned, ask the user what they learned today and stop.

## 2. Write the draft

- Write in the language the user has been using, in their voice, plainly.
- `title`: the lesson itself in one line, at most 80 characters.
- `body`: Markdown, roughly 200 to 800 characters, never above 3000. Cover what happened, what was learned, and when it is useful again. Add a short generic code example only if it helps.
- `tags`: up to 5 single words, no `#` or spaces.

The post may be read by other people. Leave out secrets, keys, tokens, personal data, customer or company names, internal URLs, file paths and private source code. Describe such things in general terms.

## 3. Open it

Call the `open_draft` tool from this plugin (`mcp__plugin_til-farm_draft__open_draft`) with `title`, `body` and `tags`. If it is a deferred tool, load it first.

- If it says the draft looks like it contains a secret, remove that part and call it once more.
- If the tool is not available, Node.js is probably missing. Show the draft in the chat with the link https://til-farm.web.app/write.

## 4. Tell the user

In one or two sentences, give the title and say that the draft is open in the browser and is not saved until they press save. If the tool returned a link instead of opening the browser, pass the link on. Do not repeat the whole draft.
