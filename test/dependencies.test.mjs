import assert from "node:assert/strict";
import test from "node:test";
import { detectDependencies } from "../src/dependencies.ts";

test("recognizes module IDs and API references within a Foundry macro body", () => {
  const code = `
    // MidiQOL and TokenMagic are only mentioned in a comment.
    const plainText = "JB2A";
    const dependency = game.modules.get("dice-so-nice");
    await new Sequence().play();
    return Tagger.getByTag("test");
  `;
  assert.deepEqual(detectDependencies(code), ["dice-so-nice", "sequencer", "tagger"]);
});
