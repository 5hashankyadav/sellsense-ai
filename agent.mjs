export const products = [
  ["Acer Aspire Lite", 35990, "Study", "Ryzen 5 · 16 GB · 512 GB"],
  ["Lenovo IdeaPad Slim 3", 44990, "Office", "Core i5 · 16 GB · 512 GB"],
  ["ASUS Vivobook 16", 54990, "Coding", "Ryzen 7 · 16 GB · 1 TB"],
  ["HP Victus 15", 64990, "Gaming", "RTX 3050 · 16 GB · 512 GB"],
  ["Lenovo LOQ 15", 74990, "Gaming", "RTX 4050 · 24 GB · 512 GB"],
  ["Apple MacBook Air M2", 79990, "Travel", "M2 · 16 GB · 256 GB"],
  ["ASUS TUF A15", 94990, "Gaming", "RTX 4060 · 16 GB · 1 TB"],
  ["Apple MacBook Air M3", 109990, "Editing", "M3 · 16 GB · 512 GB"],
];
export const money = (n) => "₹" + n.toLocaleString("en-IN");
const examples = {
  Gaming:
    "gaming games gamer play gta valorant esports fps gpu graphics minecraft fortnite",
  Study:
    "study student college classes school homework browsing lectures studies",
  Coding:
    "coding programming developer python software development code engineering compile",
  Office: "office excel business work meetings spreadsheets accounting zoom",
  Travel:
    "travel lightweight light portable battery portability commuting thin",
  Editing:
    "editing creator video rendering photoshop design animation photography",
};
function vector(s, words) {
  let v = {};
  for (let w of s.toLowerCase().match(/[a-z]+/g) || []) {
    if (words) v[w] = 1;
    else
      for (let i = 0; i < w.length; i++) v[(" " + w + " ").slice(i, i + 3)] = 1;
  }
  return v;
}
export function classify(s, words = false) {
  let x = vector(s, words),
    best = 0,
    label = "";
  for (let [k, t] of Object.entries(examples)) {
    let y = vector(t, words),
      a = Object.keys(x),
      b = Object.keys(y);
    let score = a.filter((i) => y[i]).length / Math.sqrt(a.length * b.length);
    if (score > best && score > (words ? 0 : 0.16)) {
      best = score;
      label = k;
    }
  }
  return label;
}
export function reply(l, msg, fail = false, now = Date.now()) {
  let s = msg.toLowerCase().replace(/,/g, "");
  if (
    /stop|unsubscribe|opt out|do(n't| not) (contact|message|call|follow)|no (more|further|follow)/.test(
      s,
    )
  ) {
    l.off = true;
    l.due = 0;
    l.status = "Closed";
    l.reason = "Opt-out";
    return "You’re opted out. All pending reminders are cancelled.";
  }
  if (fail || /human|manager|specialist|real person/.test(s)) {
    l.status = "Escalated";
    l.reason = fail ? "Service failure" : "Human requested";
    return (
      (fail ? "The recommendation service is unavailable. " : "") +
      "I’ve added this conversation to the human review queue."
    );
  }
  if (/not interested|bought elsewhere|too expensive|cancel booking/.test(s)) {
    l.status = "Closed";
    l.due = 0;
    l.reason = s.includes("expensive") ? "Price" : "Declined";
    return "Understood. I’ve closed this enquiry and cancelled the reminder.";
  }
  if (/discount|%|coupon|bargain/.test(s)) {
    l.reason = "Discount";
    return "I can only offer listed prices. I can suggest a lower-priced option or bring in a specialist.";
  }
  if (
    /remind|follow up|follow-up|tomorrow|later|undecided|think|unsure/.test(s)
  ) {
    if (l.off) return "Reminders are disabled for this contact.";
    if (!/remind me|follow up with me|send me/.test(s)) {
      l.reason = "Undecided";
      return "Would you like an in-chat reminder? Say “Remind me tomorrow” or “Remind me in 1 minute” for a demo.";
    }
    l.due =
      now +
      (/1 min/.test(s)
        ? 60000
        : /tomorrow/.test(s) || l.product
          ? 86400000
          : 172800000);
    return (
      "I’ll leave one reminder here " +
      (l.due - now) / 60000 +
      " minutes from now. Say stop anytime."
    );
  }
  let nums = [...s.matchAll(/\b(\d+(?:\.\d+)?)\s*(k|lakh|lac)?\b/g)]
    .map((m) => +m[1] * (m[2] == "k" ? 1000 : m[2] ? 100000 : 1))
    .filter((n) => n >= 10000);
  if (new Set(nums).size > 1 && !/between|range| to /.test(s))
    return "I see two budgets. Which is your maximum in rupees?";
  if (nums.length) l.budget = Math.max(...nums);
  let use = classify(s, true) || (!l.use && classify(s));
  if (use) l.use = use;
  let match = products.filter((p) => s.includes(p[0].toLowerCase()));
  if (l.product && /^confirm booking[.!]?$/.test(s))
    match = products.filter((p) => p[0] === l.product);
  let compare =
    /compare|versus| vs |amazon|flipkart|competitor|other store/.test(s);
  if (!l.use && !match.length && !compare)
    return "What will you use the laptop for most — gaming, coding, college, office work, travel or editing?";
  if (!l.budget && !match.length)
    return (
      "What’s your maximum budget in rupees" +
      (l.use ? " for " + l.use.toLowerCase() : "") +
      "?"
    );
  let rank = products
    .filter((p) => !l.budget || p[1] <= l.budget)
    .sort(
      (a, b) => Number(b[2] == l.use) - Number(a[2] == l.use) || b[1] - a[1],
    );
  let p = match[0] || rank[0];
  if (!p || (l.budget && p[1] > l.budget))
    return "No matching option fits that ceiling. Can you revise the budget or request a human?";
  let desc = (q) => q[0] + " at " + money(q[1]) + " (" + q[3] + ")";
  if (/^confirm booking[.!]?$/.test(s) && l.product === p[0]) {
    l.status = "Booked";
    l.due = 0;
    l.reason = "";
    return (
      "Demo reservation confirmed for " +
      desc(p) +
      ". Reference SS-" +
      l.id +
      ". No payment or real order was placed."
    );
  }
  if (l.status !== "Booked") l.status = "Qualified";
  l.product = p[0];
  if (compare) {
    l.reason = "Comparison";
    return (
      "I can’t verify external prices. Demo listings: " +
      [p, match[1] || rank.find((q) => q !== p)]
        .filter(Boolean)
        .map(desc)
        .join(" versus ") +
      ". Which matters more, price or performance?"
    );
  }
  return (
    (l.use === p[2]
      ? "For " + l.use.toLowerCase() + ", I recommend "
      : l.use
        ? "No exact use-case match. An alternative for " +
          p[2].toLowerCase() +
          " is "
        : "You selected ") +
    desc(p) +
    ". " +
    (l.budget ? money(l.budget - p[1]) + " below your limit. " : "") +
    "Say “Confirm booking” to reserve this demo unit."
  );
}
