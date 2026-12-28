import test from "node:test";
import assert from "node:assert/strict";
import { estimate } from "./engine.js";
const run = (x = {}) =>
  estimate({
    name: "Sample",
    users: 10,
    storage: 100,
    dataOut: 50,
    traffic: Array(24).fill(0),
    osControl: false,
    campusData: false,
    ...x,
  });
for (const [t, n] of [
  [0, 1],
  [70, 1],
  [71, 2],
  [140, 2],
  [141, 3],
  [850, 13],
])
  test("Small at " + t, () =>
    assert.equal(run({ traffic: Array(24).fill(t) }).sim.peak, n),
  );
for (const x of [
  { traffic: Array(23).fill(1) },
  { traffic: Array(25).fill(1) },
  { traffic: Array(24).fill(-1) },
  { storage: -1 },
  { dataOut: "bad" },
  { users: 0 },
  { campusData: 0 },
])
  test("reject " + JSON.stringify(x), () => assert.throws(() => run(x)));
test("monthly cost breakdown", () =>
  assert.deepEqual(
    run().costs.map((c) => Math.round(c.total)),
    [3330, 2178, 4770, 1950, 10117],
  ));
test("spike, recovery and decline", () => {
  const s = run({ traffic: [0, 150, 150, 0, ...Array(20).fill(0)] }).sim;
  assert.deepEqual(s.breaches, [1]);
  assert.equal(s.rows[2].active, 3);
  assert.equal(s.rows[3].active, 1);
});
test("steady load", () => {
  const d = run();
  assert.equal(d.sim.waste, 0);
  assert.equal(d.mix.base, 1);
  assert.equal(d.breakEven, null);
});
test("optimizer matches exhaustive search", () => {
  const { sim, mix } = run({
    traffic: Array.from({ length: 24 }, (_, i) => i * 87),
  });
  const all = Array.from(
    { length: sim.peak + 1 },
    (_, n) =>
      1728 * n +
      120 * sim.rows.reduce((a, row) => a + Math.max(0, row.needed - n), 0),
  );
  assert.equal(Math.round(mix.compute), Math.min(...all));
});
test("recommendation precedence", () => {
  assert.equal(
    run({ campusData: true, publicCompute: true }).deployment,
    "Hybrid",
  );
  assert.equal(run({ osControl: true, readyMade: true }).service, "IaaS");
});
