"use client";
import { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  Users,
  MessagesSquare,
  CalendarClock,
  Package,
  ChartNoAxesCombined,
  Plus,
  Search,
  ArrowRight,
  ChevronDown,
  CalendarDays,
  X,
  Send,
  Target,
  ShoppingBag,
  IndianRupee,
  AudioLines,
  Download,
  ArrowUpRight,
} from "lucide-react";
import { products, reply, money } from "../agent.mjs";
import { seed, report, date, day } from "../data.mjs";
const pages = [
  "Overview",
  "Leads",
  "Conversations",
  "Follow-ups",
  "Products",
  "Reports",
];
const icons = [
  LayoutDashboard,
  Users,
  MessagesSquare,
  CalendarClock,
  Package,
  ChartNoAxesCombined,
];
const value = (l: any) =>
  (products.find((p) => p[0] === l.product)?.[1] as number) || 0;
const initials = (n: string) =>
  n
    .split(" ")
    .map((x) => x[0])
    .join("")
    .slice(0, 2);
function chart(a: number[], b: number[], labels: string[]) {
  let max = Math.max(4, Math.ceil(Math.max(...a) / 4) * 4),
    x = (i: number) => 35 + (i * 450) / (labels.length - 1),
    y = (v: number) => 184 - (v * 164) / max;
  const line = (arr: number[]) =>
    arr
      .map((v, i) =>
        i
          ? "C" +
            (x(i) - 38) +
            " " +
            y(arr[i - 1]) +
            " " +
            (x(i) - 35) +
            " " +
            y(v) +
            " " +
            x(i) +
            " " +
            y(v)
          : "M35 " + y(v),
      )
      .join(" ");
  return (
    <svg viewBox="0 0 515 215" width="100%">
      <defs>
        <linearGradient id="shade" x2="0" y2="1">
          <stop stopColor="#10b58c" stopOpacity=".18" />
          <stop offset="1" stopColor="#10b58c" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <text x="4" y={y((max * i) / 4) + 4}>
            {(max * i) / 4}
          </text>
          <path
            d={"M35 " + y((max * i) / 4) + "h450"}
            stroke="#dee5e7"
            strokeDasharray="4 4"
          />
        </g>
      ))}
      <path d={line(a) + " L485 184H35Z"} fill="url(#shade)" />
      {[a, b].map((arr, j) => (
        <g key={j} stroke={j ? "#8c78ec" : "#00a882"}>
          <path d={line(arr)} strokeWidth="3" fill="none" />
          {arr.map((v, i) => (
            <circle
              key={i}
              cx={x(i)}
              cy={y(v)}
              r="3.6"
              fill="white"
              strokeWidth="2"
            >
              <title>
                {labels[i]} · {v}
              </title>
            </circle>
          ))}
        </g>
      ))}
      {labels.map((s, i) => (
        <text key={i} textAnchor="middle" x={x(i)} y="209">
          {s}
        </text>
      ))}
    </svg>
  );
}
export default function Home() {
  const [db, set] = useState<any>(),
    [page, go] = useState(0),
    [id, open] = useState(0),
    [q, search] = useState(""),
    [msg, type] = useState(""),
    [fail, simulate] = useState(false),
    [sync, state] = useState("Connecting"),
    [range, period] = useState(7);
  const version = useRef(0),
    queue = useRef(Promise.resolve()),
    end = useRef<HTMLDivElement>(null);
  function save(d: any) {
    set(d);
    state("Saving");
    let payload = JSON.stringify(d);
    queue.current = queue.current.then(async () => {
      try {
        let res = await fetch("/desk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ version: version.current, payload }),
        });
        if (!(await res.json()).ok) throw Error();
        version.current++;
        state("Synced");
      } catch {
        state("Save failed · reload");
      }
    });
  }
  useEffect(() => {
    let active = true;
    fetch("/desk")
      .then((r) => r.json())
      .then((r) => {
        if (!active) return;
        version.current = r.version;
        if (r.payload) {
          set(JSON.parse(r.payload));
          state("Synced");
        } else save(seed());
      })
      .catch(() => {
        if (active) {
          set(seed());
          state("Offline demo");
        }
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!db) return;
    function tick() {
      let d = structuredClone(db),
        changed = false,
        now = Date.now();
      for (let l of d.leads)
        if (l.due && l.due <= now && !l.off) {
          l.chat.push([
            "Agent",
            "Your requested reminder: still interested in " +
              (l.product || "a laptop") +
              "? I can compare alternatives.",
          ]);
          l.due = 0;
          changed = true;
        }
      let today = date(now);
      if (d.reports[0]?.date !== today) {
        d.reports.unshift({
          date: today,
          body: report(
            d.leads.filter((l: any) => date(l.time) === date(now - day)),
          ),
        });
        changed = true;
      }
      if (changed) save(d);
    }
    tick();
    let t = setInterval(tick, 5000);
    return () => clearInterval(t);
  }, [db]);
  useEffect(() => {
    end.current?.scrollIntoView();
  }, [id, db]);
  if (!db) return <main>Opening SellSense…</main>;
  let all: any[] = db.leads,
    lead = all.find((l) => l.id === id),
    days = Array.from({ length: range }, (_, i) =>
      date(Date.now() - (range - i - 1) * day),
    ),
    ls = all.filter((l) => days.includes(date(l.time))),
    booked = ls.filter((l) => l.status === "Booked"),
    qualified = ls.filter((l) => ["Booked", "Qualified"].includes(l.status)),
    due = all.filter((l) => l.due),
    total = booked.reduce((v, l) => v + value(l), 0);
  const count = (arr: any[]) =>
    days.map((d) => arr.filter((l) => date(l.time) === d).length);
  let rows = (page === 3 ? due : page ? all : ls).filter((l) =>
    (l.name + " " + l.id + " " + l.product + " " + l.status + " " + l.reason)
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  function send(s: string) {
    if (!s.trim()) return;
    let d = structuredClone(db),
      l = d.leads.splice(all.indexOf(lead), 1)[0],
      t = performance.now(),
      answer = reply(l, s, fail);
    (l.ms ??= []).push(performance.now() - t);
    l.chat.push(["You", s], ["Agent", answer]);
    d.leads.unshift(l);
    save(d);
    type("");
    simulate(false);
  }
  function nav(i: number) {
    go(i);
    search("");
    open(0);
  }
  return (
    <>
      <aside>
        <strong>
          <i>
            <AudioLines />
          </i>
          SellSense
        </strong>
        <small>WORKSPACE</small>
        {pages.map((s, i) => {
          let Icon = icons[i];
          return (
            <button
              key={s}
              className={page === i ? "on" : ""}
              onClick={() => nav(i)}
            >
              <Icon size={18} />
              {s}
              {i === 3 && <b>{due.length}</b>}
            </button>
          );
        })}
        <footer>
          <span className="avatar">SY</span>
          <div>
            Shashank Yadav<em>Workspace admin</em>
          </div>
        </footer>
      </aside>
      <main>
        <header>
          <div>
            <h1>{page ? pages[page] : "Sales overview"}</h1>
            <em>Croma laptop desk · Synthetic demo data · {sync}</em>
          </div>
          <section>
            {!page && (
              <label>
                <CalendarDays size={16} />
                Last {range} days <ChevronDown size={14} />
                <select
                  aria-label="Reporting period"
                  value={range}
                  onChange={(e) => period(+e.target.value)}
                >
                  <option value="7">Last 7 days</option>
                  <option value="3">Last 3 days</option>
                </select>
              </label>
            )}
            <button className="primary" onClick={() => open(-1)}>
              <Plus size={17} />
              New chat
            </button>
          </section>
        </header>
        {!page && (
          <>
            <div className="metrics">
              {[
                "Total leads",
                "Qualified leads",
                "Bookings",
                "Booking value",
              ].map((s, i) => {
                let Icon = [Users, Target, ShoppingBag, IndianRupee][i],
                  arr = [
                    count(ls),
                    count(qualified),
                    count(booked),
                    days.map((d) =>
                      booked
                        .filter((l) => date(l.time) === d)
                        .reduce((v, l) => v + value(l), 0),
                    ),
                  ][i];
                return (
                  <article key={s}>
                    <section>
                      <i className={"c" + i}>
                        <Icon size={17} />
                      </i>
                      {s}
                    </section>
                    <h2>
                      {
                        [
                          ls.length,
                          qualified.length,
                          booked.length,
                          money(total),
                        ][i]
                      }
                    </h2>
                    <em>
                      {
                        [
                          count(ls).at(-1) + " today",
                          Math.round(
                            (100 * qualified.length) / (ls.length || 1),
                          ) + "% of leads",
                          ((100 * booked.length) / (ls.length || 1)).toFixed(
                            1,
                          ) + "% conversion",
                          "Simulated orders",
                        ][i]
                      }
                    </em>
                    <svg viewBox="0 0 80 36">
                      <polyline
                        fill="none"
                        stroke={["#06ac85", "#8272e6", "#458bee", "#eaa043"][i]}
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                        points={arr
                          .map(
                            (v, j) =>
                              (j * 78) / (range - 1) +
                              "," +
                              (34 -
                                (31 * (v - Math.min(...arr))) /
                                  (Math.max(...arr) - Math.min(...arr) || 1)),
                          )
                          .join(" ")}
                      />
                    </svg>
                  </article>
                );
              })}
            </div>
            <div className="graphs">
              <article>
                <header>
                  <h3>Sales activity</h3>
                  <section>
                    <em>🟢 Leads</em>
                    <em>🟣 Bookings</em>
                  </section>
                </header>
                {chart(
                  count(ls),
                  count(booked),
                  days.map((d) =>
                    new Date(d).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    }),
                  ),
                )}
              </article>
              <article>
                <h3>Lead status</h3>
                <div className="ringbox">
                  {(() => {
                    let a = 0,
                      items = [
                        "Qualified",
                        "Booked",
                        "New",
                        "Closed",
                        "Escalated",
                      ].map((s, i) => {
                        let n = ls.filter((l) => l.status === s).length,
                          start = a;
                        a += (100 * n) / (ls.length || 1);
                        return {
                          s,
                          n,
                          start,
                          a,
                          c: [
                            "#0bb18c",
                            "#8979ed",
                            "#599af7",
                            "#f5bb60",
                            "#ef7272",
                          ][i],
                        };
                      });
                    return (
                      <>
                        <div
                          className="ring"
                          style={{
                            background:
                              "conic-gradient(" +
                              items
                                .map(
                                  (o) => o.c + " " + o.start + "% " + o.a + "%",
                                )
                                .join(",") +
                              ")",
                          }}
                        >
                          <div>
                            <h2>{ls.length}</h2>
                            <em>Total leads</em>
                          </div>
                        </div>
                        <div>
                          {items
                            .filter((o) => o.n)
                            .map((o) => (
                              <p key={o.s}>
                                <u style={{ background: o.c }} />
                                {o.s}
                                <b>{o.n}</b>
                              </p>
                            ))}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </article>
            </div>
          </>
        )}
        {page < 4 && (
          <article className="table">
            <header>
              <h3>
                {
                  [
                    "Recent leads",
                    "Lead directory",
                    "Chat history",
                    "Scheduled reminders",
                  ][page]
                }
              </h3>
              {!page ? (
                <button onClick={() => nav(1)}>
                  View all <ArrowRight size={15} />
                </button>
              ) : (
                <section>
                  <Search size={16} />
                  <input
                    placeholder="Search leads"
                    value={q}
                    onChange={(e) => search(e.target.value)}
                  />
                </section>
              )}
            </header>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    {[
                      "Customer",
                      "Product interest",
                      "Budget",
                      "Status",
                      page === 3
                        ? "Reminder (local)"
                        : page === 2
                          ? "Latest message"
                          : "Created (IST)",
                      "",
                    ].map((s) => (
                      <th key={s}>{s}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, page ? undefined : 5).map((l) => (
                    <tr key={l.id} onClick={() => open(l.id)}>
                      <td>
                        <section>
                          <span className={"avatar c" + (l.id % 4)}>
                            {initials(l.name)}
                          </span>
                          {l.name}
                        </section>
                      </td>
                      <td>{l.product || "Exploring"}</td>
                      <td>{l.budget ? money(l.budget) : "—"}</td>
                      <td>
                        <b className={"badge " + l.status}>{l.status}</b>
                      </td>
                      <td>
                        {page === 3
                          ? new Date(l.due).toLocaleString()
                          : page === 2
                            ? l.chat.at(-1)[1].slice(0, 36) + "…"
                            : date(l.time)}
                      </td>
                      <td>
                        <ArrowUpRight size={16} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!rows.length && <p>No matching leads.</p>}
            </div>
          </article>
        )}
        {page === 4 && (
          <div className="metrics">
            {products.map(([n, v, k, s]) => (
              <article key={n}>
                <Package />
                <h3>{n}</h3>
                <em>
                  {k} · {s}
                </em>
                <h3>{money(v)}</h3>
              </article>
            ))}
          </div>
        )}
        {page === 5 &&
          [
            {
              date: "Live · last 7 days",
              body: report(
                all.filter((l) => date(l.time) >= date(Date.now() - 6 * day)),
              ),
            },
            ...db.reports,
          ].map((r) => (
            <article key={r.date}>
              <header>
                <h3>
                  {r.date.startsWith("Live")
                    ? r.date
                    : "Daily digest delivered " +
                      r.date +
                      " · previous day IST"}
                </h3>
                <a
                  download="SellSense.txt"
                  href={
                    "data:text/plain;charset=utf-8," +
                    encodeURIComponent(r.body)
                  }
                >
                  <Download />
                </a>
              </header>
              <pre>{r.body}</pre>
            </article>
          ))}
      </main>
      {!!id && (
        <div className="overlay" onClick={() => open(0)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <header>
              <h3>{lead?.name || "New conversation"}</h3>
              <button aria-label="Close" onClick={() => open(0)}>
                <X />
              </button>
            </header>
            {!lead ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  let name = String(
                    new FormData(e.currentTarget).get("name"),
                  ).trim();
                  if (!name) return;
                  let l = {
                    name,
                    id: Math.max(...all.map((l) => l.id)) + 1,
                    status: "New",
                    time: Date.now(),
                    chat: [
                      [
                        "Agent",
                        "Hi " +
                          name +
                          "! What’s your budget and how will you use your laptop?",
                      ],
                    ],
                  };
                  save({ ...db, leads: [l, ...all] });
                  open(l.id);
                }}
              >
                <p>
                  Use a synthetic customer name. Prices and bookings are
                  simulated.
                </p>
                <input
                  name="name"
                  placeholder="Customer name"
                  required
                  maxLength={45}
                />
                <button className="primary">Start chat</button>
              </form>
            ) : (
              <>
                <em>
                  SS-{id} · {lead.status} · {lead.use || "Discovering needs"} ·{" "}
                  {lead.reason || "No objections"}{" "}
                  {lead.off ? "· Opted out" : ""}
                </em>
                <div className="thread">
                  {lead.chat.map(([who, s]: string[], i: number) => (
                    <div key={i} className={who}>
                      <em>{who}</em>
                      {s}
                    </div>
                  ))}
                  <div ref={end} />
                </div>
                <section className="chips">
                  {[
                    "Gaming under 70k",
                    "Compare options",
                    "Confirm booking",
                    "Remind me in 1 minute",
                    "Stop",
                  ].map((s) => (
                    <button key={s} onClick={() => send(s)}>
                      {s}
                    </button>
                  ))}
                </section>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    send(msg);
                  }}
                >
                  <input
                    maxLength={500}
                    placeholder="Type a message…"
                    value={msg}
                    onChange={(e) => type(e.target.value)}
                  />
                  <button aria-label="Send" className="primary">
                    <Send size={17} />
                  </button>
                </form>
                <section>
                  <input
                    type="checkbox"
                    checked={fail}
                    onChange={(e) => simulate(e.target.checked)}
                  />{" "}
                  Simulate service failure on next turn
                </section>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
