// Local self-test for the Cloudflare Workers port (run: node selftest.mjs).
// Drives the Worker's fetch handler with the same cases as the Python
// self-test and asserts the same behaviours.
import worker from "./worker.js";

let failures = 0;
function check(name, cond) {
  console.log((cond ? "PASS " : "FAIL ") + name);
  if (!cond) failures++;
}

async function rpc(body) {
  const res = await worker.fetch(
    new Request("https://example.workers.dev/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
  );
  return { status: res.status, json: JSON.parse(await res.text()) };
}

async function get(path) {
  const res = await worker.fetch(new Request("https://example.workers.dev" + path));
  return { status: res.status, text: await res.text() };
}

// GET routes
let r = await get("/health");
check("GET /health ok", r.status === 200 && JSON.parse(r.text).status === "ok");
r = await get("/");
check("GET / service line", r.status === 200 && r.text.includes("PlainPaper MCP server"));
r = await get("/nope");
check("GET unknown 404", r.status === 404);

// initialize
r = await rpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
check("initialize serverInfo", r.json.result.serverInfo.name === "plainpaper");

// tools/list
r = await rpc({ jsonrpc: "2.0", id: 2, method: "tools/list" });
check(
  "tools/list = 3 tools, all readOnly",
  r.json.result.tools.length === 3 &&
    r.json.result.tools.every((t) => t.annotations.readOnlyHint === true && t.annotations.destructiveHint === false)
);

// start_explanation
r = await rpc({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "start_explanation", arguments: { document_type: "hydro bill" } } });
const t0 = r.json.result.content[0].text;
check("start_explanation names the kind", t0.includes("your hydro bill"));
check("start_explanation has redaction checklist", t0.includes("COVER THE PRIVATE NUMBERS") && t0.includes("SIN"));

// check_readback: values echoed, uncertain flagged, nothing invented
r = await rpc({
  jsonrpc: "2.0", id: 4, method: "tools/call",
  params: { name: "check_readback", arguments: {
    amounts: [{ label: "Balance due", value: "$84.10" }, { label: "Late charge", value: "4.32", uncertain: true }],
    deadlines: [{ label: "Pay by", value: "January 9, 2027" }],
    names: ["Toronto Hydro"],
  } },
});
const t2 = r.json.result.content[0].text;
check("readback echoes values", t2.includes("$84.10") && t2.includes("January 9, 2027") && t2.includes("Toronto Hydro"));
check("readback flags uncertain", t2.includes("couldn't read this clearly") && t2.includes('"4.32"'));
check("readback waits for confirmation", t2.includes("confirm this list"));

// check_readback empty
r = await rpc({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "check_readback", arguments: {} } });
check("readback empty case", r.json.result.content[0].text.includes("I did not read any amounts"));

// make_summary
r = await rpc({
  jsonrpc: "2.0", id: 6, method: "tools/call",
  params: { name: "make_summary", arguments: {
    what: "Your hydro bill for November", sender: "Toronto Hydro",
    amount: "$84.10", deadline: "January 9, 2027",
    next_step: "Pay $84.10 by January 9, 2027",
  } },
});
const t7 = r.json.result.content[0].text;
check("summary renders fields", t7.includes("YOUR LETTER - SUMMARY") && t7.includes("Toronto Hydro"));
check("summary shouts the deadline", t7.includes("*** DEADLINE: January 9, 2027 ***"));

// unknown tool / method errors
r = await rpc({ jsonrpc: "2.0", id: 7, method: "tools/call", params: { name: "nope", arguments: {} } });
check("unknown tool error -32602", r.json.error && r.json.error.code === -32602);
r = await rpc({ jsonrpc: "2.0", id: 8, method: "bogus" });
check("unknown method error -32601", r.json.error && r.json.error.code === -32601);

// notification -> 202, no body
{
  const res = await worker.fetch(new Request("https://example.workers.dev/mcp", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
  }));
  check("notification returns 202", res.status === 202);
}

console.log(failures === 0 ? "SELFTEST PASSED: worker matches the Python behaviour" : `SELFTEST FAILED: ${failures} check(s)`);
process.exit(failures === 0 ? 0 : 1);
