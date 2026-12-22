// Longest palindromic substring length, one answer per input line.
//
// Grader contract (program/v1): the test's lines are the only file in
// /input (<id>.in); answers go to /output/<id>.out, one decimal integer
// per line, in order. Input is printable ASCII, every line ends in LF
// (the last one too), a line is at most 5,000 characters, and an empty
// line's answer is 0. Characters compare exactly as written: case,
// spaces and punctuation all count.
//
// Algorithm: Manacher's algorithm, linear time per line. d1[i] is the
// radius count of odd palindromes centred at i (longest length
// 2*d1[i]-1); d2[i] is the radius of even palindromes centred between
// i-1 and i (longest length 2*d2[i]). The answer is the maximum over
// both. Working on the raw bytes is exact because the input is ASCII,
// so one character is one byte.
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_LINE = 5000;
let d1 = new Int32Array(MAX_LINE);
let d2 = new Int32Array(MAX_LINE);

function longestPalindrome(buf: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n <= 1) return n;
  if (n > d1.length) {
    // The brief caps a line at 5,000 characters; grow rather than
    // silently truncating if a longer line ever appears.
    d1 = new Int32Array(n);
    d2 = new Int32Array(n);
  }
  let best = 1;

  // Odd-length palindromes.
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) {
      best = len;
      if (best === n) return best;
    }
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }

  // Even-length palindromes.
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d2[i] = k;
    const len = 2 * k;
    if (len > best) {
      best = len;
      if (best === n) return best;
    }
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }
  return best;
}

function solve(data: Buffer): string {
  const answers: string[] = [];
  let start = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      // LF: the line is data[start..i); an empty line answers 0.
      answers.push(String(longestPalindrome(data, start, i)));
      start = i + 1;
    }
  }
  // Every line ends in LF, so nothing after the last LF is a line.
  // If a final piece without LF ever appears, it is still a line.
  if (start < data.length) {
    answers.push(String(longestPalindrome(data, start, data.length)));
  }
  return answers.length === 0 ? "" : answers.join("\n") + "\n";
}

function main(): void {
  const argIn = process.argv[2];
  const argOut = process.argv[3];
  if (argIn !== undefined && argOut !== undefined) {
    writeFileSync(argOut, solve(readFileSync(argIn)));
    return;
  }
  const names = readdirSync("/input").filter((n) => n.endsWith(".in"));
  const name = names[0];
  const data = readFileSync(join("/input", name));
  mkdirSync("/output", { recursive: true });
  writeFileSync(join("/output", name.slice(0, -3) + ".out"), solve(data));
}

main();
