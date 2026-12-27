// Balanced brackets checker, one verdict per input line.
// Reads the .in file(s) in /input, writes /output/<id>.out with lowercase
// true/false per line. Only the six bracket bytes ()[]{} count; every other
// byte (including UTF-8 continuation bytes, which never equal ASCII) is
// ignored. A line is balanced when brackets close in reverse open order;
// the empty line is balanced.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

// Lookup: opener byte -> its matching closer byte; closer byte -> 1; else 0.
const kind = new Uint8Array(256);
kind[40] = 41; // ( -> )
kind[91] = 93; // [ -> ]
kind[123] = 125; // { -> }
kind[41] = 1;
kind[93] = 1;
kind[125] = 1;

function solve(data: Buffer): string {
  // Stack of expected closer bytes, sized for the worst case (all openers).
  const stack = new Uint8Array(data.length);
  const out: string[] = [];
  let top = 0;
  let ok = true;
  for (let i = 0; i < data.length; i++) {
    const b = data[i];
    if (b === 10) {
      out.push(ok && top === 0 ? "true" : "false");
      top = 0;
      ok = true;
      continue;
    }
    if (!ok) continue; // verdict already false; just scan to line end
    const k = kind[b];
    if (k > 1) {
      stack[top++] = k;
    } else if (k === 1) {
      if (top === 0 || stack[top - 1] !== b) ok = false;
      else top--;
    }
  }
  // Trailing bytes without LF form a final line; a trailing LF does not
  // create an extra empty line. An empty file has no lines.
  if (data.length > 0 && data[data.length - 1] !== 10) {
    out.push(ok && top === 0 ? "true" : "false");
  }
  return out.length ? out.join("\n") + "\n" : "";
}

mkdirSync("/output", { recursive: true });
for (const name of readdirSync("/input").filter((f) => f.endsWith(".in"))) {
  const data = readFileSync("/input/" + name);
  writeFileSync("/output/" + name.replace(/\.in$/, ".out"), solve(data));
}
