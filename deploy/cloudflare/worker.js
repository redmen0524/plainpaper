// PlainPaper MCP server — Cloudflare Workers port of mcp/server.py.
// Same three state-free, read-only tools and the same JSON-RPC surface:
//   POST /mcp  (JSON-RPC: initialize, tools/list, tools/call, ping)
//   GET /health, GET /
// Ported 2026-12-21 after Render (card gate) and Hugging Face (paid
// Docker Spaces) both blocked free deployment. Behaviour is verified
// against the Python self-test cases by deploy/cloudflare/selftest.mjs.

const REDACTION_CHECKLIST = `STEP 0 - BEFORE YOU TAKE A PHOTO, COVER THE PRIVATE NUMBERS

Cover these with a finger, a sticky note, or a marker:
  - Account numbers (bank, utility, customer, loan)
  - Policy numbers and claim numbers
  - Full card numbers (credit, debit, health benefits cards)
  - SIN (Social Insurance Number) or SSN (Social Security Number)
  - Health card numbers / medical record numbers
  - Barcodes and QR codes printed on the letter
  - Signatures
  - If the letter is about someone else, that person's private numbers

Never photograph or paste a password, PIN, or one-time code.

Safe and needed - leave these visible:
  - The sender's name and organisation
  - The date on the letter
  - Amounts and deadlines
  - What each amount is for
  - A reference number shown as last 4 digits only (cover the rest)
  - The sender's phone number and address printed on the letter

When the private numbers are covered, reply "covered" and send a photo
of page 1. One page at a time - front and back both count.`;

function startExplanation(documentType = "") {
  const kind = (documentType || "document").trim() || "document";
  return {
    step: 0,
    text: `We will explain your ${kind} in plain language, one step at a time.\n\n` + REDACTION_CHECKLIST,
  };
}

function formatGroup(title, items) {
  const lines = [];
  for (let item of items || []) {
    if (typeof item === "string") item = { label: title.replace(/s$/, ""), value: item };
    const label = String(item.label ?? title.replace(/s$/, ""));
    const value = String(item.value ?? "");
    if (item.uncertain) {
      lines.push(`- ${label}: I couldn't read this clearly (it looks like "${value}") - please check this one against the paper.`);
    } else {
      lines.push(`- ${label}: ${value}`);
    }
  }
  return lines;
}

function checkReadback(fields) {
  fields = fields || {};
  const sections = [];
  for (const [key, title] of [
    ["amounts", "Amounts"],
    ["dates", "Dates"],
    ["deadlines", "Deadlines"],
    ["names", "Names"],
    ["phones", "Phone numbers"],
  ]) {
    const lines = formatGroup(title, fields[key]);
    if (lines.length) sections.push(title + ":\n" + lines.join("\n"));
  }
  const body = sections.length
    ? sections.join("\n\n")
    : "I did not read any amounts, dates, deadlines, names, or phone numbers.";
  return {
    step: 2,
    text:
      "PLEASE CHECK THESE AGAINST YOUR PAPER\n\n" +
      body +
      "\n\nIf anything is wrong, tell me the correct value. The explanation starts only after you confirm this list.",
  };
}

function makeSummary(fields) {
  fields = fields || {};
  const what = String(fields.what ?? "").trim();
  const sender = String(fields.sender ?? "").trim();
  const deadline = String(fields.deadline ?? "").trim();
  const amount = String(fields.amount ?? "").trim();
  const nextStep = String(fields.next_step ?? "").trim();
  const bar = "=".repeat(46);
  const lines = [bar, "YOUR LETTER - SUMMARY", bar, ""];
  if (what) lines.push(`What this was: ${what}`);
  if (sender) lines.push(`From: ${sender}`);
  if (amount) lines.push(`Amount: ${amount}`);
  if (deadline) lines.push("", `*** DEADLINE: ${deadline} ***`, "");
  if (nextStep) lines.push(`Your next step: ${nextStep}`);
  lines.push("", "Want help replying to this letter?");
  return { step: 7, text: lines.join("\n") };
}

const TOOL_FUNCTIONS = {
  start_explanation: (a) => startExplanation(a.document_type ?? ""),
  check_readback: (a) => checkReadback(a),
  make_summary: (a) => makeSummary(a),
};

const TOOLS = [
  {
    name: "start_explanation",
    title: "Start an explanation",
    description:
      "Opens the PlainPaper workflow for a letter, bill, statement, or form. Returns the Step 0 checklist of private numbers to cover before photographing the document, and the intake prompt for the first page.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        document_type: {
          type: "string",
          description:
            "Optional general kind of document, for example letter, bill, statement, or form. No document contents and no private numbers.",
        },
      },
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: "check_readback",
    title: "Check the read-back list",
    description:
      "Takes the amounts, dates, deadlines, names, and phone numbers read from one document and returns a formatted list for the user to check against the paper. A field marked uncertain is shown as not clearly readable. Values are only echoed back; none are created or changed.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        amounts: { type: "array", items: { type: "object", properties: { label: { type: "string" }, uncertain: { type: "boolean" }, value: { type: "string" } }, required: ["label", "value"] } },
        dates: { type: "array", items: { type: "object", properties: { label: { type: "string" }, uncertain: { type: "boolean" }, value: { type: "string" } }, required: ["label", "value"] } },
        deadlines: { type: "array", items: { type: "object", properties: { label: { type: "string" }, uncertain: { type: "boolean" }, value: { type: "string" } }, required: ["label", "value"] } },
        names: { type: "array", items: { type: "object", properties: { label: { type: "string" }, uncertain: { type: "boolean" }, value: { type: "string" } }, required: ["label", "value"] } },
        phones: { type: "array", items: { type: "object", properties: { label: { type: "string" }, uncertain: { type: "boolean" }, value: { type: "string" } }, required: ["label", "value"] } },
      },
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: "make_summary",
    title: "Make the one-screen summary",
    description:
      "Takes the confirmed explanation fields for one document and renders the closing one-screen summary: what the document was, its deadline shown prominently, and the single next step. Uses only the fields it is given.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        amount: { type: "string", description: "The main confirmed amount, if any. Omit if there is none." },
        deadline: { type: "string", description: "The confirmed deadline, if the document has one. Omit if there is none." },
        next_step: { type: "string", description: "The single next step for the user." },
        sender: { type: "string", description: "Who sent the document." },
        what: { type: "string", description: "One line saying what the document was." },
      },
      required: ["what", "next_step"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
];

function handleRequest(request) {
  const method = request.method ?? "";
  const id = request.id ?? null;
  let result;
  if (method === "initialize") {
    result = {
      protocolVersion: "2025-03-26",
      capabilities: { tools: {} },
      serverInfo: { name: "plainpaper", version: "0.1.0" },
    };
  } else if (method === "tools/list") {
    result = { tools: TOOLS };
  } else if (method === "tools/call") {
    const params = request.params ?? {};
    const name = params.name ?? "";
    const args = params.arguments ?? {};
    const fn = TOOL_FUNCTIONS[name];
    if (!fn) {
      return { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown tool: ${name}` } };
    }
    const out = fn(args);
    result = { content: [{ type: "text", text: out.text }], isError: false };
  } else if (method === "ping") {
    result = {};
  } else if (id === null || id === undefined) {
    return null; // notification, no reply
  } else {
    return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
  }
  if (id === null || id === undefined) return null;
  return { jsonrpc: "2.0", id, result };
}

function jsonResponse(status, obj) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (request.method === "GET") {
      if (path === "/health") {
        return jsonResponse(200, { status: "ok", service: "plainpaper", version: "0.1.0" });
      }
      if (path === "/") {
        return new Response(
          "PlainPaper MCP server - POST JSON-RPC to /mcp, GET /health for status.\n",
          { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } }
        );
      }
      return jsonResponse(404, { error: "not found" });
    }
    if (request.method === "POST") {
      if (path !== "/mcp") return jsonResponse(404, { error: "not found" });
      let rpc;
      try {
        rpc = JSON.parse(await request.text());
      } catch {
        return jsonResponse(400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
      }
      if (typeof rpc !== "object" || rpc === null || Array.isArray(rpc)) {
        return jsonResponse(400, { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } });
      }
      const response = handleRequest(rpc);
      if (response === null) return new Response("", { status: 202, headers: { "Content-Type": "application/json" } });
      return jsonResponse(200, response);
    }
    return jsonResponse(404, { error: "not found" });
  },
};
