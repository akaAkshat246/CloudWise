import { rates as r } from "./config.js";
export function validate(w) {
  const valid = (x, min = 0) => Number.isInteger(x) && x >= min && x <= 1000000;
  if (!w || typeof w.name !== "string" || !w.name.trim() || w.name.length > 60)
    throw Error("Enter a scenario name of 1–60 characters.");
  if (!valid(w.users, 1)) throw Error("Enter 1–1,000,000 users.");
  if (
    ![w.storage, w.dataOut].every(
      (x) => Number.isFinite(x) && x >= 0 && x <= 1000000,
    )
  )
    throw Error("Storage and transfer must each be 0–1,000,000 GB.");
  if (
    !Array.isArray(w.traffic) ||
    w.traffic.length !== 24 ||
    !w.traffic.every((x) => valid(x))
  )
    throw Error("Enter 24 whole traffic values from 0 to 1,000,000 req/s.");
  if (!["Small", "Medium", "Large"].includes(w.size ?? "Small"))
    throw Error("Choose a VM size.");
  for (const key of [
    "osControl",
    "campusData",
    "shared",
    "readyMade",
    "publicCompute",
  ])
    if (
      typeof w[key] !== "boolean" &&
      !(w[key] === undefined && !["osControl", "campusData"].includes(key))
    )
      throw Error("Expected true or false for " + key);
}
export function simulate(traffic, size) {
  const [capacity, price] = r[size];
  const need = traffic.map((t) =>
    Math.max(r.minimum, Math.ceil(t / (capacity * r.target))),
  );
  const peak = Math.max(...need);
  const rows = need.map((n, i) => {
    const active = Math.min(...need.slice(Math.max(0, i - r.delay), i + 1));
    return {
      hour: i,
      traffic: traffic[i],
      needed: n,
      active,
      breach: traffic[i] > active * capacity,
      short: active < n,
    };
  });
  const sum = (key) => rows.reduce((s, x) => s + x[key], 0);
  const fixed = peak * 24 * price * r.days,
    elastic = sum("active") * price * r.days;
  return {
    rows,
    peak,
    fixed,
    elastic,
    ideal: sum("needed") * price * r.days,
    waste: 100 * (1 - sum("needed") / (24 * peak)),
    saved: fixed - elastic,
    breaches: rows.filter((x) => x.breach).map((x) => x.hour),
  };
}
export function estimate(w) {
  validate(w);
  const size = w.size ?? "Small",
    price = r[size][1],
    hours = 24 * r.days;
  const sim = simulate(w.traffic, size),
    paas = simulate(w.traffic, "PaaS");
  const servers = simulate(w.traffic, "Large").peak;
  const storage = w.storage * r.storage,
    transfer = w.dataOut * r.transfer;
  const bill = (label, compute) => ({
    label,
    compute,
    storage,
    transfer,
    total: compute + storage + transfer,
  });
  const costs = [
    bill("On-demand IaaS", sim.elastic),
    bill("Reserved IaaS", sim.peak * price * hours * (1 - r.discount)),
    bill("PaaS", paas.elastic),
    bill("SaaS", w.users * r.perUser),
    bill("On-premise", servers * (r.purchase / r.life + r.upkeep)),
  ];
  let mix = { compute: Infinity };
  for (const base of new Set([0, ...sim.rows.map((x) => x.needed)])) {
    const extra = sim.rows.reduce(
      (s, x) => s + Math.max(0, x.needed - base),
      0,
    );
    const compute = price * (base * hours * (1 - r.discount) + extra * r.days);
    if (compute < mix.compute)
      mix = { base, burst: sim.peak - base, ...bill("Mixed IaaS", compute) };
  }
  const months = Array.from({ length: r.life }, (_, i) => ({
    month: i + 1,
    cloud: sim.ideal * (i + 1),
    local: servers * (r.purchase + r.upkeep * (i + 1)),
  }));
  const [service, why] = w.osControl
    ? ["IaaS", "You need control of the operating system."]
    : w.readyMade
      ? ["SaaS", "A ready-made application meets your needs."]
      : ["PaaS", "You can deploy custom code on a managed runtime."];
  const [deployment, reason] = w.campusData
    ? w.publicCompute
      ? ["Hybrid", "Keep data on campus and run eligible compute publicly."]
      : ["Private", "Keep the entire workload on campus."]
    : w.shared
      ? ["Community", "Institutions share the infrastructure."]
      : ["Public", "No campus or institutional restrictions apply."];
  return {
    service,
    deployment,
    why,
    reason,
    sim,
    paas,
    costs,
    mix,
    months,
    breakEven: months.find((m) => m.local < m.cloud)?.month ?? null,
  };
}
