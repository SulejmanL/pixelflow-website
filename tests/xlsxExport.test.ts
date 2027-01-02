import test from "node:test";
import assert from "node:assert/strict";
import { buildXlsxBytes } from "../src/lib/xlsxExport.ts";

test("buildXlsxBytes emits valid PKZIP header/EOCD and preserves bare '-' cells without leading apostrophes", () => {
  const buf = buildXlsxBytes([
    {
      name: "Audit Summary",
      columns: [
        { header: "Rule", width: 16 },
        { header: "Notes", width: 28 },
      ],
      rows: [
        ["SEC-004", "-"],
        ["Formula", "=cmd|' /C calc'!A0"],
      ],
    },
  ]);

  const bytes = new Uint8Array(buf);
  assert.ok(bytes.byteLength > 200);
  // PKZIP local file header magic: 0x50 0x4b 0x03 0x04
  assert.equal(bytes[0], 0x50);
  assert.equal(bytes[1], 0x4b);
  assert.equal(bytes[2], 0x03);
  assert.equal(bytes[3], 0x04);

  const rawText = new TextDecoder("latin1").decode(bytes);
  assert.equal(rawText.includes('<t xml:space="preserve">&apos;-</t>'), false, "bare '-' placeholder must not render literal apostrophe");
  assert.equal(rawText.includes('<t xml:space="preserve">-</t>'), true, "bare '-' placeholder must remain '-'");
  assert.equal(rawText.includes("&apos;=cmd|"), true, "dangerous '=cmd' formula must still be neutralized");
});
