import assert from "node:assert/strict";
import test from "node:test";
import { startProbe } from "../src/foundry-channel-probe.mjs";

test("read-only probe checks Origin, secret and replay", async () => {
  const origin = "http://localhost:30000";
  const probe = await startProbe(origin);
  const request = (from, key) => fetch(probe.endpoint, {
    method: "POST",
    headers: { Origin: from, Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ protocol: 1, version: "14.361", macroCount: 0, moduleCount: 0 }),
  });
  try {
    assert.equal((await request("http://localhost:30001", probe.key)).status, 403);
    assert.equal((await request(origin, "0".repeat(64))).status, 403);
    assert.equal((await request(origin, probe.key)).status, 204);
    assert.deepEqual(await probe.accepted, { protocol: 1, version: "14.361", macroCount: 0, moduleCount: 0 });
    assert.equal((await request(origin, probe.key)).status, 409);
  } finally {
    await probe.close();
  }
});
