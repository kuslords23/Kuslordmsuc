import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const api = readFileSync(new URL("../api/studio/providers.ts", import.meta.url), "utf8")
const ui = readFileSync(new URL("../src/components/AIProducerHub.tsx", import.meta.url), "utf8")
const studio = readFileSync(new URL("../src/components/Studio.tsx", import.meta.url), "utf8")

for (const id of ["suno", "stability_audio", "replicate", "fal", "elevenlabs"]) assert.ok(api.includes('id: "' + id + '"'), "registry contains " + id)
assert.ok(api.includes("secretsStayServerSide: true"))
assert.ok(api.includes("generationRequiresExplicitApproval: true"))
assert.ok(api.includes("usableNow: false"), "music adapters are not falsely marked ready")
assert.ok(ui.includes("/api/studio/providers"))
assert.ok(ui.includes("Key detected · adapter pending"))
assert.ok(studio.includes("AIProducerHub"))
assert.ok(studio.includes('"producer"'))
console.log("Studio provider registry checks passed.")
