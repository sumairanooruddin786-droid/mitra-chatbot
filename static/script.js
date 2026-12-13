const $ = id => document.getElementById(id);
const KEY = "mitra.chat";
let chat = [], busy = false;
try { chat = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}

// Turns the model's Markdown (bold, headings, code) into page elements, without innerHTML.
function format(div, text) {
  const add = (tag, value) => {
    const node = document.createElement(tag);
    node.textContent = value;
    div.append(node);
  };
  div.replaceChildren();
  text.split("```").forEach((part, i) => {
    if (i % 2) { add("pre", part.replace(/^[\w+-]*\n/, "").trimEnd()); return; }
    part = part.replace(/^#{1,6} +(.+)$/gm, (_, title) => `**${title.replace(/\*\*/g, "")}**`);
    part.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/).forEach(piece => {
      if (/^\*\*[^*\n]+\*\*$/.test(piece)) add("strong", piece.slice(2, -2));
      else if (/^`[^`\n]+`$/.test(piece)) add("code", piece.slice(1, -1));
      else if (piece) div.append(piece);
    });
  });
}
function bubble(role, text) {
  const div = document.createElement("div");
  div.className = "msg " + role;
  if (role === "assistant") format(div, text); else div.textContent = text;
  $("chat").append(div);
  $("chat").scrollTop = $("chat").scrollHeight;
  return div;
}
function store() { try { localStorage.setItem(KEY, JSON.stringify(chat.slice(-40))); } catch {} }
function render() {
  $("chat").replaceChildren();
  bubble("assistant", "Salam! I am Mitra. What would you like to know?");
  chat.forEach(m => bubble(m.role, m.content));
}
function setBusy(value) {
  busy = value;
  document.querySelectorAll("button").forEach(b => b.disabled = value);
}
async function send(text) {
  text = text.trim();
  if (busy || !text) return;
  setBusy(true);
  $("input").value = "";
  bubble("user", text);
  const answer = bubble("assistant", "Thinking…");
  try {
    const res = await fetch("/chat", {method: "POST", headers: {"Content-Type": "application/json"},
      body: JSON.stringify({mode: $("mode").value,
        messages: [...chat.slice(-15), {role: "user", content: text}]})});
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    format(answer, data.response);
    chat.push({role: "user", content: text}, {role: "assistant", content: data.response.slice(0, 8000)});
    store();
  } catch (e) {
    answer.className = "msg error";
    answer.textContent = e.message || "Something went wrong.";
    $("input").value = text;
  }
  setBusy(false);
}
$("form").onsubmit = e => { e.preventDefault(); send($("input").value); };
$("input").onkeydown = e => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send($("input").value); }
};
$("ideas").onclick = e => { if (e.target.tagName === "BUTTON") send(e.target.textContent); };
$("new").onclick = () => { chat = []; store(); render(); };
$("export").onclick = () => {
  const text = chat.map(m => `${m.role === "user" ? "You" : "Mitra"}: ${m.content}`).join("\n\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], {type: "text/plain"}));
  a.download = "mitra-chat.txt";
  a.click();
};
render();