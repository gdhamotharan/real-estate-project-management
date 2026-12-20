import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../server/app.js";

// A stand-in for the AI service, so the request and the handling of its answer can be checked without a key.
let reply, sent;
const standIn = createServer((req, res) => {
  let body = "";
  req.on("data", d => (body += d));
  req.on("end", () => {
    sent = { headers: req.headers, body: JSON.parse(body) };
    if (reply.status) return res.writeHead(reply.status, { "content-type": "application/json", "x-should-retry": "false" }).end('{"type":"error","error":{"type":"x","message":"x"}}');
    res.writeHead(200, { "content-type": "text/event-stream" });
    const send = e => res.write(`event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`);
    send({ type: "message_start", message: { id: "msg_1", type: "message", role: "assistant", model: "claude-opus-5-5", content: [], stop_reason: null, usage: { input_tokens: 1, output_tokens: 1 } } });
    send({ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } });
    send({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: reply.text ?? "" } });
    send({ type: "content_block_stop", index: 0 });
    send({ type: "message_delta", delta: { stop_reason: reply.stop ?? "end_turn" }, usage: { output_tokens: 1 } });
    send({ type: "message_stop" });
    res.end();
  });
});
await new Promise(r => standIn.listen(0, "127.0.0.1", r));
process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${standIn.address().port}`;
process.env.ANTHROPIC_API_KEY = "made-up-key";
const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.on("listening", r));
test.after(() => { server.close(); standIn.close(); });

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
const send = async (bytes, consent = "yes") => {
  const form = new FormData();
  if (consent) form.append("consent", consent);
  form.append("file", new Blob([bytes]), "scan");
  const r = await fetch(`http://127.0.0.1:${server.address().port}/api/scan-reading`, { method: "POST", headers: { "X-PropIntel": "upload" }, body: form });
  return [r.status, await r.json()];
};

test("a scan is sent only with consent, and only a PDF or picture", async () => {
  sent = null;
  assert.equal((await send(png, ""))[0], 400);
  assert.equal((await send("plain words"))[0], 400);
  assert.equal(sent, null, "nothing left this computer");
});

test("the file goes to the service and its answer comes back", async () => {
  const answer = { pages: ["made-up page"], fields: { name: "Plot 7", owner: "A. Sample" }, unclear: ["The date is faint"] };
  reply = { text: JSON.stringify(answer) };
  assert.deepEqual(await send(png), [200, answer]);
  assert.equal(sent.headers.authorization, "Bearer made-up-key");
  assert.equal(sent.body.model, "claude-opus-5-5");
  assert.equal(sent.body.fallbacks, "default");
  assert.deepEqual(sent.body.messages[0].content[0], { type: "image", source: { type: "base64", media_type: "image/png", data: png.toString("base64") } });
  await send(Buffer.from("%PDF-1.4 made up"));
  assert.equal(sent.body.messages[0].content[0].type, "document");
});

test("a failure is reported, never filled in", async () => {
  for (const [given, status] of [[{ text: "", stop: "refusal" }, 422], [{ text: "{", stop: "max_tokens" }, 422], [{ text: "not the form" }, 502], [{ status: 401 }, 503], [{ status: 429 }, 429], [{ status: 500 }, 502]]) {
    reply = given;
    const [code, body] = await send(png);
    assert.equal(code, status, JSON.stringify(given));
    assert.ok(body.error && !body.fields);
  }
});
