import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
import { formatScriptText, parseScriptText, ScriptTextError } from "../src/fate-script-text.mjs";

const control = String.raw`
	// Кириллица 🎲 https://example.org/a/b
	/* Markdown: **text**, \`\`\` */
	const path = "C:\\Users\\GM\\Fate";
	const escape = "\n\t\\\"";
	const regex = /^(?:https?:\/\/)?(?:\[(?:[a-f0-9:]+)\]|[\w.-]+)(?::\d{1,5})?$/iu;
	const nested = \`<div style="color:red">
	\`\`\`html
	DOLLAR{items.map(x => \`<p>DOLLAR{x}</p>\`).join("")}
	<script type="application/json">{"value":"x"}</script>
	\`\`\`
	</div>\`;
	
`.replaceAll("\\`", "`").replaceAll("DOLLAR", "$");
const hash = (text) => createHash("sha256").update(text, "utf8").digest("hex");

for (const [label, code] of [
  ["LF", control], ["CRLF", control.replaceAll("\n", "\r\n")],
  ["mixed endings", control.replace("\n", "\r\n")], ["empty", ""],
  ["trailing CR", "return 42;\r"], ["large", control.repeat(6000)],
]) {
  test("exact round-trip " + label, () => {
    const encoded = formatScriptText({ name: "🎲", tags: ["тест"] }, code);
    const result = parseScriptText("До блока\n~~~text\n" + encoded + "\n~~~\nПосле блока");
    assert.deepEqual(result.metadata, { name: "🎲", tags: ["тест"] });
    assert.equal(result.code, code);
    assert.equal(hash(result.code), hash(code));
  });
}

test("explicit raw mode preserves all whitespace and fences", () => {
  const source = "\uFEFF\n" + control + "\r\n";
  assert.equal(parseScriptText(source, { raw: true }).code, source);
});

test("LF framing and leading BOM", () => {
  const source = "\uFEFF" + formatScriptText({}, control).replaceAll("\r\n", "\n");
  assert.equal(parseScriptText(source).code, control);
});

test("damaged or ambiguous blocks preserve the original input in the error", () => {
  const valid = formatScriptText({}, "return 42;");
  for (const source of [
    "return 42;",
    valid.replace("{}", "{"),
    valid.replace("{}", '{"tags":[1]}'),
    valid.replace("<<<END FATE SCRIPT>>>", ""),
    valid.replace("return 42;\r\n", ""),
    valid + "\n" + valid,
    valid + "\n<<<END FATE SCRIPT>>>",
  ]) {
    assert.throws(() => parseScriptText(source), (error) =>
      error instanceof ScriptTextError && error.input === source);
  }
});

test("serializer rejects marker collisions", () => {
  assert.throws(() => formatScriptText({}, "/*\n<<<END FATE SCRIPT>>>\n*/"), ScriptTextError);
});
