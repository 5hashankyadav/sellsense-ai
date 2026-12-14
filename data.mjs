import { products, money } from "./agent.mjs";
export const day = 86400000;
export const date = (t) => new Date(t + 19800000).toISOString().slice(0, 10);
export function seed() {
  let leads = [],
    n = 0;
  [9, 15, 12, 19, 14, 22, 18].forEach((count, d) => {
    for (let i = 0; i < count; i++) {
      let id = 1000 + n++,
        p = products[(id * 5 + d) % 8],
        name = [
          "Aarav Sharma",
          "Priya Mehta",
          "Rohan Gupta",
          "Ananya Rao",
          "Kabir Singh",
          "Maya Patel",
          "Ishaan Shah",
          "Diya Bose",
          "Arjun Nair",
          "Sara Khan",
          "Neha Jain",
        ][n % 11];
      let status =
        i < [2, 4, 3, 7, 4, 8, 6][d]
          ? "Booked"
          : i % 5 === 0
            ? "Closed"
            : i % 3
              ? "Qualified"
              : "New";
      let due = i % 7 === 0 && status === "Qualified" ? Date.now() + day : 0;
      leads.push({
        id,
        name,
        status,
        time: Date.now() - (6 - d) * day,
        product: p[0],
        use: p[2],
        budget: p[1] + 5010,
        reason: status === "Closed" ? "Price" : due ? "Undecided" : "",
        due,
        chat: [
          ["You", p[2] + " laptop under " + money(p[1] + 5010)],
          ["Agent", p[0] + " · " + money(p[1]) + " — " + p[3]],
          ...(status === "Booked"
            ? [
                ["You", "Confirm booking"],
                ["Agent", "Reserved SS-" + id],
              ]
            : due
              ? [["You", "Remind me tomorrow"]]
              : []),
        ],
      });
    }
  });
  return { leads: leads.reverse(), reports: [] };
}
export function report(ls) {
  let counts = (k) =>
    Object.entries(
      ls.reduce((o, l) => {
        if (l[k]) o[l[k]] = (o[l[k]] || 0) + 1;
        return o;
      }, {}),
    ).sort((a, b) => b[1] - a[1]);
  let ms = ls.flatMap((l) => l.ms || []),
    lost = ls.filter((l) => l.status === "Closed");
  return [
    ls.length +
      " leads · " +
      ls.filter((l) => l.status === "Booked").length +
      " reservations · " +
      lost.length +
      " closed without booking",
    "Demand: " +
      counts("product")
        .map((x) => x.join(" × "))
        .join(", "),
    "Objections and flags: " +
      (counts("reason")
        .map((x) => x.join(" × "))
        .join(", ") || "None"),
    "Next action: " +
      (ls.some((l) => l.status === "Escalated")
        ? "Review escalations first."
        : ls.filter((l) => l.reason === "Price").length
          ? "Show a lower-cost alternative before checkout for " +
            ls.filter((l) => l.reason === "Price").length +
            " price-related losses."
          : "Review undecided leads for reminder consent."),
    ms.length +
      " measured turns · " +
      (ms.length
        ? (ms.reduce((a, b) => a + b, 0) / ms.length).toFixed(2) +
          " ms mean local inference"
        : "no timing yet") +
      " · ₹0 model API spend",
  ].join("\n\n");
}
