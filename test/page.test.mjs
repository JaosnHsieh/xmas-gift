// Runs each invite page's own script against the ids that page really has,
// so a script that looks for a missing element fails here.
import assert from "node:assert/strict";
import { invitePage } from "../src/pages.js";

function run(page) {
  const sent = [];
  const fake = () => {
    const on = {};
    return {
      on, value: "", checked: false, hidden: false, textContent: "", classList: { toggle() {} },
      addEventListener(type, fn) { on[type] = fn; }, setAttribute() {}, append() {}, replaceChildren() {},
    };
  };
  const els = new Map([...page.matchAll(/ id="([\w-]+)"/g)].map((m) => [m[1], fake()]));
  els.get("init").textContent = page.match(/id="init">([\s\S]*?)<\/script>/)[1];
  const document = { getElementById: (id) => els.get(id) || null, querySelectorAll: () => [], createElement: fake };
  const script = page.match(/<script>([\s\S]*?)<\/script>/)[1];
  const fetch = async (url, opt) => (sent.push([url, JSON.parse(opt.body)]), { ok: true, json: async () => ({ ok: true }) });
  new Function("document", "location", "fetch", script)(document, { pathname: "/abc123" }, fetch);
  return { els, sent };
}

const me = { code: "abc123", name: "A", wish_json: '{"mode":"any"}', gives_to: null, bought: 0 };
run(invitePage({ me, status: "collecting", recipient: null, settings: {} }));

const { els, sent } = run(invitePage({ me: { ...me, gives_to: "def456" }, status: "matched", recipient: { wish_json: '{"mode":"any"}' }, settings: {} }));
const box = els.get("bought");
assert.ok(box.on.change, "the bought checkbox has a handler");
box.checked = true;
await box.on.change();
assert.deepEqual(sent, [["/abc123/bought", { bought: true }]]);

console.log("page tests ok");
