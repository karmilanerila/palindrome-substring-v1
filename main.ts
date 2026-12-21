// Longest palindromic substring length per input line.
// Reads the single file in /input, writes answers to /output/<id>.out.
// Manacher's algorithm with separate odd (d1) and even (d2) radii over raw
// bytes: no sentinel characters, so ^ # $ and spaces in the input are safe.
// Input is printable ASCII, LF-terminated lines, exact character comparison.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

// Radii buffers are allocated once at the maximum line length (5,000) and
// reused for every line, so a 20,000-line test does no per-line allocation.
const d1 = new Int32Array(5000);
const d2 = new Int32Array(5000);

function longestPalindrome(buf: Buffer, start: number, n: number): number {
  if (n === 0) return 0;
  let best = 1;
  // Odd radii: d1[i] = number of odd palindromes centred at i (radius count).
  let l = 0, r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && buf[start + i - k] === buf[start + i + k]) k++;
    d1[i] = k--;
    if (i + k > r) { l = i - k; r = i + k; }
    const len = 2 * d1[i] - 1;
    if (len > best) best = len;
  }
  // Even radii: d2[i] = max radius of even palindrome centred between i-1, i.
  l = 0; r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && buf[start + i - k - 1] === buf[start + i + k]) k++;
    d2[i] = k--;
    if (i + k > r) { l = i - k - 1; r = i + k; }
    const len = 2 * d2[i];
    if (len > best) best = len;
  }
  return best;
}

const files = readdirSync("/input").filter((f) => f.endsWith(".in"));
const name = files[0];
const data = readFileSync("/input/" + name);
const out: string[] = [];
let lineStart = 0;
for (let i = 0; i < data.length; i++) {
  if (data[i] === 10) {
    out.push(String(longestPalindrome(data, lineStart, i - lineStart)));
    lineStart = i + 1;
  }
}
// Spec guarantees a trailing LF; if bytes remain, treat them as a final line.
if (lineStart < data.length) {
  out.push(String(longestPalindrome(data, lineStart, data.length - lineStart)));
}
mkdirSync("/output", { recursive: true });
writeFileSync("/output/" + name.replace(/\.in$/, ".out"), out.join("\n") + "\n");
