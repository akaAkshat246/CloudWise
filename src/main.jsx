import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Cloud,
  LayoutDashboard,
  SlidersHorizontal,
  Bookmark,
  Columns2,
  BookOpen,
  ArrowUpRight,
  Download,
  Play,
  Pause,
  ArrowRight,
  Server,
  Coins,
  Activity,
  Link2,
  X,
  ChartSpline,
  Layers,
} from "lucide-react";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./style.css";
import { estimate } from "../engine";
import { rates as r } from "../config";

const templates = {
  "College ERP": [10, 8, 5, 5, 10, 25, 60, 110, 220, 340, 460, 390, 300, 230, 300, 360, 260, 160, 90, 80, 60, 40, 30, 15],
  "Food delivery": [20, 15, 10, 10, 15, 20, 40, 80, 150, 200, 300, 500, 850, 700, 400, 250, 200, 300, 500, 800, 850, 600, 250, 100],
  "Exam rush": [5, 5, 5, 5, 5, 10, 15, 25, 60, 800, 480, 260, 140, 95, 60, 50, 40, 35, 30, 25, 20, 15, 10, 5],
};

const sample = (name) => ({
  name,
  traffic: templates[name],
  users: 800,
  storage: 100,
  dataOut: 250,
  size: "Small",
  osControl: false,
  campusData: name !== "Food delivery",
  publicCompute: true,
  shared: false,
  readyMade: false,
});

const money = (x) => "₹" + x.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const hour = (x) => String(x).padStart(2, "0") + ":00";
const offline = location.protocol === "file:";
const base = import.meta.env.VITE_API_URL || "http://localhost:4000";

async function api(path, data) {
  const res = await fetch(
    base + path,
    data ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) } : {},
  );
  const result = await res.json();
  if (!res.ok) throw Error(result.error);
  return result;
}

function Chart({ sim }) {
  const [i, set] = useState(10);
  const [play, toggle] = useState(false);

  useEffect(() => {
    if (!play) return;
    const timer = setInterval(() => set((v) => (v + 1) % 24), 850);
    return () => clearInterval(timer);
  }, [play]);

  const row = sim.rows[i];
  const x = (j) => 34 + j * 29;
  const y = (n) => 177 - (n * 145) / sim.peak;
  const points = (key) => sim.rows.map((a, j) => `${x(j)},${y(a[key])}`).join(" ");

  return (
    <section className="graph">
      <div className="flex">
        <h2>Instance demand</h2>
        <button onClick={() => toggle(!play)}>
          {play ? <Pause /> : <Play />}
          {play ? "Pause" : "Simulate"}
        </button>
      </div>
      <div className="legend">
        <span>● Required</span>
        <span>● Active</span>
        <span>┄ Fixed peak</span>
      </div>
      <svg
        className="plot"
        viewBox="0 0 730 210"
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect();
          set(Math.min(23, Math.max(0, Math.round((((e.clientX - b.left) * 730) / b.width - 34) / 29))));
        }}
      >
        <defs>
          <linearGradient id="wash" x2="0" y2="1">
            <stop stopColor="#adfa9e" stopOpacity=".35" />
            <stop offset="1" stopColor="#adfa9e" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[...new Set([0, 0.25, 0.5, 0.75, 1].map((a) => Math.round(a * sim.peak)))].map((n) => (
          <g key={n}>
            <text x="26" y={y(n) + 5} textAnchor="end">{n}</text>
            <path d={`M34 ${y(n)}h667`} stroke={n === sim.peak ? "#b6c8c4" : "#345451"} strokeDasharray={n === sim.peak ? "6 5" : "2 4"} />
          </g>
        ))}
        {sim.rows.map((a, j) => (
          <g key={j}>
            {(j % 4 === 0 || j === 23) && <text x={x(j)} y="202" textAnchor="middle">{hour(j)}</text>}
            {a.breach && <rect x={x(j) - 8} y="172" width="16" height="5" rx="2" fill="#ff896e" />}
          </g>
        ))}
        <polygon fill="url(#wash)" points={`34,177 ${points("needed")} 701,177`} />
        <polyline points={points("needed")} stroke="#aeff97" fill="none" strokeWidth="3" />
        <polyline points={points("active")} stroke="#ffbb77" strokeDasharray="6 4" fill="none" strokeWidth="2.5" />
        <path d={`M${x(i)} 12v165`} stroke="white" strokeOpacity=".6" />
        <circle cx={x(i)} cy={y(row.needed)} r="6" fill="#aeff97" stroke="#103833" strokeWidth="2" />
      </svg>
      <div className="readout">
        <b>{hour(i)}</b> {row.traffic} req/s · {row.needed} needed · {row.active} active{" "}
        <strong>{row.breach ? "SLA breach" : row.short ? "Above target" : "Within target"}</strong>
      </div>
      <input aria-label="Inspect hour" type="range" min="0" max="23" value={i} onChange={(e) => set(+e.target.value)} />
    </section>
  );
}

function Costs({ d }) {
  return (
    <section>
      <div className="flex">
        <h2>Monthly cost comparison</h2>
        <small>INR / {r.days} DAYS</small>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {["Model", "Compute / plan", "Storage", "Transfer", "Total"].map((k) => <th key={k}>{k}</th>)}
            </tr>
          </thead>
          <tbody>
            {d.costs.map((c) => (
              <tr key={c.label}>
                <td>{c.label}</td>
                {["compute", "storage", "transfer", "total"].map((k) => <td key={k}>{money(c[k])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        On-demand and PaaS use active hours. PaaS has {d.paas.breaches.length} capacity breach hours. Reserved and
        on-premise cover peak demand. All plans include the same storage and transfer charges.
      </p>
    </section>
  );
}

function Details({ d, w }) {
  const { mix, months, sim } = d;
  const max = Math.max(...months.flatMap((m) => [m.local, m.cloud]));
  return (
    <>
      <Costs d={d} />
      <div className="pair">
        <section>
          <h2>Best mixed plan</h2>
          <h1>{money(mix.total)}</h1>
          <p>Reserve {mix.base} {w.size} VMs and add up to {mix.burst} on demand. Includes storage and transfer.</p>
          <p>Save {money(sim.ideal - mix.compute)} vs. on-demand with full hourly coverage. Schedule bursts ahead of time.</p>
        </section>
        <section>
          <h2>{d.breakEven ? `On-premise wins in month ${d.breakEven}` : `No break-even in ${r.life} months`}</h2>
          <svg viewBox="0 0 360 96" style={{ width: "100%" }}>
            {["local", "cloud"].map((k, j) => (
              <polyline
                key={k}
                points={months.map((m, i) => `${(i * 355) / (months.length - 1)},${92 - (86 * m[k]) / max}`).join(" ")}
                fill="none"
                stroke={j ? "#138364" : "#d37a25"}
                strokeWidth="3"
              />
            ))}
          </svg>
          <p>
            Month 1 → {r.life} · Cumulative compute
            <br />
            <b style={{ color: "#138364" }}>Cloud {money(months.at(-1).cloud)}</b> ·{" "}
            <b style={{ color: "#a3510a" }}>On-site {money(months.at(-1).local)}</b>
          </p>
        </section>
      </div>
      <section>
        <h2>Capacity audit · {w.size} VM</h2>
        <p>
          SLA breaches at {sim.breaches.map(hour).join(", ") || "no hours"}. Above target at{" "}
          {sim.rows.filter((a) => a.short).map((a) => hour(a.hour)).join(", ") || "no hours"}.
        </p>
        <p>
          Fixed {money(sim.fixed)} · Active {money(sim.elastic)} · Pre-scaled {money(sim.ideal)} per month for compute.
          Pre-scale {r.delay} hour ahead to avoid shortages. Reactive savings include hours of unmet demand.
        </p>
      </section>
    </>
  );
}

function Editor({ w, apply, close }) {
  const [v, set] = useState(w);
  const [err, error] = useState("");
  const field = (k, value) => set({ ...v, [k]: value });

  return (
    <div className="shade">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            estimate(v);
            apply(v);
          } catch (e) {
            error(e.message);
          }
        }}
      >
        <div className="flex">
          <h2>Configure workload</h2>
          <button type="button" aria-label="Close" onClick={close}><X /></button>
        </div>
        <p>Start from a template or edit any field.</p>
        <div className="row">
          {Object.keys(templates).map((t) => (
            <button type="button" key={t} onClick={() => set(sample(t))}>{t}</button>
          ))}
        </div>
        <div className="pair">
          {[
            ["name", "Scenario name"],
            ["users", "Users"],
            ["storage", "Storage (GB)"],
            ["dataOut", "Monthly data out (GB)"],
          ].map(([k, l]) => (
            <label key={k}>
              {l}
              <input
                required
                type={k === "name" ? "text" : "number"}
                step="any"
                value={v[k]}
                onChange={(e) => field(k, k === "name" || !e.target.value ? e.target.value : +e.target.value)}
              />
            </label>
          ))}
        </div>
        {[
          ["osControl", "I need operating system control"],
          ["readyMade", "A ready-made app is sufficient"],
          ["campusData", "Data must stay on campus"],
          ["publicCompute", "Allow public compute for non-sensitive work"],
          ["shared", "Share infrastructure across institutions"],
        ].map(([k, l]) => (
          <label key={k}>
            <input type="checkbox" checked={!!v[k]} onChange={(e) => field(k, e.target.checked)} />
            {l}
          </label>
        ))}
        <h3>Hourly traffic · requests per second</h3>
        <div className="hours">
          {v.traffic.map((a, i) => (
            <label key={i}>
              {hour(i)}
              <input
                required
                type="number"
                min="0"
                value={a}
                onChange={(e) =>
                  field("traffic", v.traffic.map((b, j) => (i === j ? (e.target.value === "" ? "" : +e.target.value) : b)))
                }
              />
            </label>
          ))}
        </div>
        {err && <p role="alert">{err}</p>}
        <button className="primary">Run estimate <ArrowRight /></button>
      </form>
    </div>
  );
}

function Rules() {
  return (
    <section>
      <h2>How we decide</h2>
      <p>OS control takes priority and selects IaaS. Otherwise choose SaaS for an existing application or PaaS for custom code.</p>
      <p>
        Campus data takes priority. Choose hybrid if public compute is allowed, private otherwise. Without campus
        restrictions use community for shared institutions and public for everyone else.
      </p>
      <h3>ABES Cloud · fictional rates</h3>
      {["Small", "Medium", "Large", "PaaS"].map((k) => (
        <p key={k}>{k} · ₹{r[k][1]}/hour · {r[k][0]} requests/second</p>
      ))}
      <p>
        Reserve at {r.discount * 100}% off for {24 * r.days} hours. SaaS costs ₹{r.perUser}/user/month. On-premise equals
        Large at ₹{r.purchase} over {r.life} months plus ₹{r.upkeep}/server/month. Each option adds ₹{r.storage}/GB
        stored and ₹{r.transfer}/GB sent.
      </p>
      <p>
        Round demand up at {r.target * 100}% capacity with at least {r.minimum} instance. Start ready at midnight. Scale
        down immediately and allow {r.delay} hour for additions. A red mark indicates traffic beyond physical capacity.
        The amber line shows active instances.
      </p>
      <p>
        Repeat this day {r.days} times. Waste is unused fixed instance-hours divided by total fixed hours, based on
        required instances. Mixed plans and break-even assume advance scheduling. Break-even uses the upfront purchase
        and upkeep, excluding common charges.
      </p>
    </section>
  );
}

const nav = [
  ["Overview", LayoutDashboard],
  ["Saved scenarios", Bookmark],
  ["Compare", Columns2],
  ["How we decide", BookOpen],
];

function App() {
  const [w, change] = useState(sample("College ERP"));
  const [page, go] = useState(0);
  const [edit, open] = useState(false);
  const [message, msg] = useState("");
  const [saved, save] = useState(() => JSON.parse(localStorage.getItem(offline ? "cw-preview" : "cw") || "[]"));
  const [a, A] = useState(0);
  const [b, B] = useState(1);
  const [status, state] = useState("Local preview");
  const [remote, setRemote] = useState(null);

  const d = remote?.w === w ? remote.data : estimate(w);
  const s = d.sim;

  function load(v) {
    change(v);
    go(0);
    open(false);
    msg("");
    window.scrollTo(0, 0);
    if (location.pathname.startsWith("/scenario/")) history.replaceState(null, "", "/");
  }

  function remember(item) {
    save((old) => {
      const list = [item, ...old.filter((x) => x.id !== item.id)];
      localStorage.setItem(offline ? "cw-preview" : "cw", JSON.stringify(list));
      return list;
    });
  }

  useEffect(() => {
    if (offline) return;
    api("/health")
      .then((x) => state(x.database === "atlas" ? "Atlas connected" : "Demo server"))
      .catch(() => state("API offline"));
    const id = location.pathname.split("/scenario/")[1];
    if (id) {
      api("/api/scenarios/" + id)
        .then((v) => {
          change(v);
          remember({ id, w: v });
        })
        .catch(() => msg("Could not open the shared scenario. Showing the sample workload."));
    }
  }, []);

  useEffect(() => {
    if (!offline) {
      api("/api/estimate", w)
        .then((data) => setRemote({ data, w }))
        .catch(() => state("API offline"));
    }
  }, [w]);

  async function persist() {
    try {
      const id = offline ? Date.now().toString() : (await api("/api/scenarios", w)).id;
      remember({ id, w });
      msg(offline ? "Saved in this browser. Deploy with Atlas for share links." : "Saved. Open Saved scenarios to copy the link.");
    } catch {
      msg("Save failed. Check your server and database connection.");
    }
  }

  return (
    <>
      <aside>
        <div className="brand"><Cloud />CloudWise</div>
        <small>WORKSPACE</small>
        {nav.map(([name, Icon], i) => (
          <button
            key={name}
            className={page === i ? "selected" : ""}
            onClick={() => {
              go(i);
              msg("");
              window.scrollTo(0, 0);
            }}
          >
            <Icon />
            {name}
          </button>
        ))}
        <div className="bottom">
          <b>ABES Cloud</b>
          <p>Simulated pricing · INR</p>
          <small>● {status}</small>
        </div>
      </aside>
      <main>
        <header>
          <div>
            <small>WORKSPACE　 /　 {nav[page][0].toUpperCase()}</small>
            <h1>{page ? nav[page][0] : w.name}</h1>
          </div>
          <div className="row">
            {!page && (
              <>
                <button onClick={() => window.print()} title="Print or save as PDF"><Download />Export PDF</button>
                <button onClick={persist}><Bookmark />Save</button>
              </>
            )}
            <button className="primary" onClick={() => open(true)}><SlidersHorizontal />Edit workload</button>
          </div>
        </header>
        {message && <div role="status">{message}</div>}
        {!page && (
          <>
            <div className="flex summary">
              <span>{w.users.toLocaleString("en-IN")} users　·　{w.storage} GB storage　·　{w.dataOut} GB out</span>
              <select aria-label="VM size" value={w.size} onChange={(e) => change({ ...w, size: e.target.value })}>
                {["Small", "Medium", "Large"].map((k) => <option key={k} value={k}>{k} VM · ₹{r[k][1]}/hr</option>)}
              </select>
            </div>
            <div className="stats">
              {[
                [Coins, "Monthly IaaS", money(d.costs[0].total), "On-demand · all charges"],
                [Server, "Peak instances", s.peak, `${Math.max(...w.traffic)} req/s at peak`],
                [ChartSpline, "Scaling savings", money(s.saved), "vs. fixed peak / month"],
                [Activity, "SLA breaches", `${s.breaches.length}h`, "of 24 simulated hours"],
              ].map(([Icon, k, n, t]) => (
                <section key={k}>
                  <div className="row"><Icon />{k}</div>
                  <h1>{n}</h1>
                  <span>{t}</span>
                </section>
              ))}
            </div>
            <div className="hero">
              <Chart sim={s} />
              <section className="advisor">
                <small><Layers /> RECOMMENDATION</small>
                <h2>{d.service} + {d.deployment}</h2>
                <p>{d.why} {d.reason}</p>
                <button onClick={() => go(3)}>How we decide <ArrowUpRight /></button>
                <div className="meter">
                  <b>{s.waste.toFixed(1)}%</b> fixed capacity waste
                  <progress value={s.waste} max="100" />
                </div>
              </section>
            </div>
            <Details d={d} w={w} />
          </>
        )}
        {page === 1 && (
          <section>
            <h2>Saved on this device</h2>
            <p>{offline ? "Local preview stores scenarios in your browser." : "Anyone with the generated link can read a scenario. Use fictional data only."}</p>
            {!saved.length && <p>Save your first workload from Overview.</p>}
            {saved.map((item) => (
              <div className="flex item" key={item.id}>
                <b>{item.w.name} · {money(estimate(item.w).costs[0].total)}</b>
                <div className="row">
                  {!offline && (
                    <button
                      onClick={async () => {
                        const url = `${location.origin}/scenario/${item.id}`;
                        try {
                          await navigator.clipboard.writeText(url);
                          msg("Link copied");
                        } catch {
                          msg(url);
                        }
                      }}
                    >
                      <Link2 />
                      Copy link
                    </button>
                  )}
                  <button onClick={() => load(item.w)}>Open</button>
                </div>
              </div>
            ))}
          </section>
        )}
        {page === 2 &&
          (saved.length < 2 ? (
            <section>Save two workloads from Overview to compare them here.</section>
          ) : (
            <div className="pair">
              {[a, b].map((n, j) => {
                const v = saved[n].w;
                const result = estimate(v);
                return (
                  <section key={j}>
                    <select aria-label={`Scenario ${j + 1}`} value={n} onChange={(e) => (j ? B : A)(+e.target.value)}>
                      {saved.map((o, i) => <option key={i} value={i}>{i + 1}. {o.w.name}</option>)}
                    </select>
                    <h2>{result.service} + {result.deployment}</h2>
                    <p>{v.users} users · {result.sim.peak} peak {v.size} VMs · {result.sim.breaches.length} breach hours</p>
                    {result.costs.map((c) => (
                      <div className="flex item" key={c.label}>
                        {c.label}
                        <b>{money(c.total)}</b>
                      </div>
                    ))}
                  </section>
                );
              })}
            </div>
          ))}
        {page === 3 && <Rules />}
      </main>
      {edit && <Editor w={w} apply={load} close={() => open(false)} />}
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
