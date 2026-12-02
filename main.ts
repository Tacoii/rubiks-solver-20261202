import fs from "node:fs";
import path from "node:path";
const U1 = 0, U2 = 1, U3 = 2, U4 = 3, U5 = 4, U6 = 5, U7 = 6, U8 = 7, U9 = 8;
const R1 = 9, R2 = 10, R3 = 11, R4 = 12, R5 = 13, R6 = 14, R7 = 15, R8 = 16, R9 = 17;
const F1 = 18, F2 = 19, F3 = 20, F4 = 21, F5 = 22, F6 = 23, F7 = 24, F8 = 25, F9 = 26;
const D1 = 27, D2 = 28, D3 = 29, D4 = 30, D5 = 31, D6 = 32, D7 = 33, D8 = 34, D9 = 35;
const L1 = 36, L2 = 37, L3 = 38, L4 = 39, L5 = 40, L6 = 41, L7 = 42, L8 = 43, L9 = 44;
const B1 = 45, B2 = 46, B3 = 47, B4 = 48, B5 = 49, B6 = 50, B7 = 51, B8 = 52, B9 = 53;
const CORNER_FACELETS = [
[U9, R1, F3], [U7, F1, L3], [U1, L1, B3], [U3, B1, R3],
[D3, F9, R7], [D1, L9, F7], [D7, B9, L7], [D9, R9, B7],
];
const CORNER_COLORS = [
[0, 1, 2], [0, 2, 4], [0, 4, 5], [0, 5, 1],
[3, 2, 1], [3, 4, 2], [3, 5, 4], [3, 1, 5],
];
const EDGE_FACELETS = [
[U6, R2], [U8, F2], [U4, L2], [U2, B2],
[D6, R8], [D2, F8], [D4, L8], [D8, B8],
[F6, R4], [F4, L6], [B6, L4], [B4, R6],
];
const EDGE_COLORS = [
[0, 1], [0, 2], [0, 4], [0, 5],
[3, 1], [3, 2], [3, 4], [3, 5],
[2, 1], [2, 4], [5, 4], [5, 1],
];
const MOVE_CP = [
[3, 0, 1, 2, 4, 5, 6, 7],
[4, 1, 2, 0, 7, 5, 6, 3],
[1, 5, 2, 3, 0, 4, 6, 7],
[0, 1, 2, 3, 5, 6, 7, 4],
[0, 2, 6, 3, 4, 1, 5, 7],
[0, 1, 3, 7, 4, 5, 2, 6],
];
const MOVE_CO = [
[0, 0, 0, 0, 0, 0, 0, 0],
[2, 0, 0, 1, 1, 0, 0, 2],
[1, 2, 0, 0, 2, 1, 0, 0],
[0, 0, 0, 0, 0, 0, 0, 0],
[0, 1, 2, 0, 0, 2, 1, 0],
[0, 0, 1, 2, 0, 0, 2, 1],
];
const MOVE_EP = [
[3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11],
[8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0],
[0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11],
[0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11],
[0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11],
[0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7],
];
const MOVE_EO = [
[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
[0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0],
[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
[0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1],
];
const FACE_NAMES = ["U", "R", "F", "D", "L", "B"];
const POW_NAMES = ["", "2", "'"];
function mulCubie(aCp, aCo, aEp, aEo, bCp, bCo, bEp, bEo) {
const cp = new Uint8Array(8);
const co = new Uint8Array(8);
for (let i = 0; i < 8; i++) {
cp[i] = aCp[bCp[i]];
co[i] = (aCo[bCp[i]] + bCo[i]) % 3;
}
const ep = new Uint8Array(12);
const eo = new Uint8Array(12);
for (let i = 0; i < 12; i++) {
ep[i] = aEp[bEp[i]];
eo[i] = aEo[bEp[i]] ^ bEo[i];
}
return { cp, co, ep, eo };
}
function invCubie(cp, co, ep, eo) {
const icp = new Uint8Array(8);
const ico = new Uint8Array(8);
for (let i = 0; i < 8; i++) icp[cp[i]] = i;
for (let i = 0; i < 8; i++) ico[i] = (3 - co[icp[i]]) % 3;
const iep = new Uint8Array(12);
const ieo = new Uint8Array(12);
for (let i = 0; i < 12; i++) iep[ep[i]] = i;
for (let i = 0; i < 12; i++) ieo[i] = eo[iep[i]];
return { cp: icp, co: ico, ep: iep, eo: ieo };
}
const ALL_MOVES = [];
for (let f = 0; f < 6; f++) {
let cur = {
cp: Uint8Array.from(MOVE_CP[f]),
co: Uint8Array.from(MOVE_CO[f]),
ep: Uint8Array.from(MOVE_EP[f]),
eo: Uint8Array.from(MOVE_EO[f]),
};
ALL_MOVES.push(cur);
for (let p = 1; p < 3; p++) {
cur = mulCubie(cur.cp, cur.co, cur.ep, cur.eo, MOVE_CP[f], MOVE_CO[f], MOVE_EP[f], MOVE_EO[f]);
ALL_MOVES.push(cur);
}
}
function parseFacelets(str) {
const map = { U: 0, R: 1, F: 2, D: 3, L: 4, B: 5 };
const f = new Uint8Array(54);
for (let i = 0; i < 54; i++) f[i] = map[str[i]];
const cp = new Uint8Array(8);
const co = new Uint8Array(8);
for (let i = 0; i < 8; i++) {
const cf = CORNER_FACELETS[i];
let ori = 0;
for (; ori < 3; ori++) {
if (f[cf[ori]] === 0 || f[cf[ori]] === 3) break;
}
const col1 = f[cf[(ori + 1) % 3]];
const col2 = f[cf[(ori + 2) % 3]];
for (let j = 0; j < 8; j++) {
if (col1 === CORNER_COLORS[j][1] && col2 === CORNER_COLORS[j][2]) {
cp[i] = j;
co[i] = ori % 3;
break;
}
}
}
const ep = new Uint8Array(12);
const eo = new Uint8Array(12);
for (let i = 0; i < 12; i++) {
const ef = EDGE_FACELETS[i];
for (let j = 0; j < 12; j++) {
if (f[ef[0]] === EDGE_COLORS[j][0] && f[ef[1]] === EDGE_COLORS[j][1]) {
ep[i] = j; eo[i] = 0; break;
}
if (f[ef[0]] === EDGE_COLORS[j][1] && f[ef[1]] === EDGE_COLORS[j][0]) {
ep[i] = j; eo[i] = 1; break;
}
}
}
return { cp, co, ep, eo };
}
function C(n, k) {
if (k > n) return 0;
let r = 1;
for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
return r;
}
function getTwist(co) {
let r = 0;
for (let i = 0; i < 7; i++) r = r * 3 + co[i];
return r;
}
function setTwist(t) {
const co = new Uint8Array(8);
let p = 0;
for (let i = 6; i >= 0; i--) {
co[i] = t % 3;
p += co[i];
t = (t / 3) | 0;
}
co[7] = (3 - (p % 3)) % 3;
return co;
}
function getFlip(eo) {
let r = 0;
for (let i = 0; i < 11; i++) r = (r << 1) | eo[i];
return r;
}
function setFlip(fl) {
const eo = new Uint8Array(12);
let p = 0;
for (let i = 10; i >= 0; i--) {
eo[i] = fl & 1;
p ^= eo[i];
fl >>= 1;
}
eo[11] = p;
return eo;
}
function getSlice(ep) {
let a = 0, x = 0;
for (let j = 11; j >= 0; j--) {
if (ep[j] >= 8) {
a += C(11 - j, x + 1);
x++;
}
}
return a;
}
function setSlice(a) {
const ep = new Uint8Array(12);
ep.fill(0);
let x = 4;
for (let j = 0; j < 12; j++) {
const c = C(11 - j, x);
if (a >= c) {
ep[j] = 8 + (4 - x);
a -= c;
x--;
} else {
ep[j] = 0;
}
}
let idx = 0;
for (let j = 0; j < 12; j++) {
if (ep[j] === 0) ep[j] = idx++;
}
return ep;
}
function getPerm(arr, n) {
let idx = 0;
for (let i = 0; i < n; i++) {
let cnt = 0;
for (let j = i + 1; j < n; j++) {
if (arr[j] < arr[i]) cnt++;
}
idx = idx * (n - i) + cnt;
}
return idx;
}
function setPerm(idx, n) {
const arr = new Uint8Array(n);
const avail = [];
for (let i = 0; i < n; i++) avail.push(i);
const fact = [1];
for (let i = 1; i <= n; i++) fact.push(fact[i - 1] * i);
for (let i = 0; i < n; i++) {
const f = fact[n - 1 - i];
const q = (idx / f) | 0;
idx %= f;
arr[i] = avail.splice(q, 1)[0];
}
return arr;
}
function getSlicePerm(ep) {
const sub = new Uint8Array(4);
for (let i = 0; i < 4; i++) sub[i] = ep[8 + i] - 8;
return getPerm(sub, 4);
}
function setSlicePerm(idx) {
const sub = setPerm(idx, 4);
const ep = new Uint8Array(12);
for (let i = 0; i < 8; i++) ep[i] = i;
for (let i = 0; i < 4; i++) ep[8 + i] = sub[i] + 8;
return ep;
}
const N_TWIST = 2187, N_FLIP = 2048, N_SLICE = 495;
const N_CP = 40320, N_EP8 = 40320, N_SP = 24;
const twistMove = new Uint16Array(N_TWIST * 18);
for (let i = 0; i < N_TWIST; i++) {
const co = setTwist(i);
for (let m = 0; m < 18; m++) {
const mv = ALL_MOVES[m];
const nco = new Uint8Array(8);
for (let k = 0; k < 8; k++) nco[k] = (co[mv.cp[k]] + mv.co[k]) % 3;
twistMove[i * 18 + m] = getTwist(nco);
}
}
const flipMove = new Uint16Array(N_FLIP * 18);
for (let i = 0; i < N_FLIP; i++) {
const eo = setFlip(i);
for (let m = 0; m < 18; m++) {
const mv = ALL_MOVES[m];
const neo = new Uint8Array(12);
for (let k = 0; k < 12; k++) neo[k] = eo[mv.ep[k]] ^ mv.eo[k];
flipMove[i * 18 + m] = getFlip(neo);
}
}
const sliceMove = new Uint16Array(N_SLICE * 18);
for (let i = 0; i < N_SLICE; i++) {
const ep = setSlice(i);
for (let m = 0; m < 18; m++) {
const mv = ALL_MOVES[m];
const nep = new Uint8Array(12);
for (let k = 0; k < 12; k++) nep[k] = ep[mv.ep[k]];
sliceMove[i * 18 + m] = getSlice(nep);
}
}
const P2_MOVES = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16];
const cpMove = new Uint16Array(N_CP * 10);
for (let i = 0; i < N_CP; i++) {
const cp = setPerm(i, 8);
for (let mi = 0; mi < 10; mi++) {
const mv = ALL_MOVES[P2_MOVES[mi]];
const ncp = new Uint8Array(8);
for (let k = 0; k < 8; k++) ncp[k] = cp[mv.cp[k]];
cpMove[i * 10 + mi] = getPerm(ncp, 8);
}
}
const ep8Move = new Uint16Array(N_EP8 * 10);
for (let i = 0; i < N_EP8; i++) {
const ep = setPerm(i, 8);
for (let mi = 0; mi < 10; mi++) {
const mv = ALL_MOVES[P2_MOVES[mi]];
const nep = new Uint8Array(8);
for (let k = 0; k < 8; k++) nep[k] = ep[mv.ep[k]];
ep8Move[i * 10 + mi] = getPerm(nep, 8);
}
}
const spMove = new Uint8Array(N_SP * 10);
for (let i = 0; i < N_SP; i++) {
const ep = setSlicePerm(i);
for (let mi = 0; mi < 10; mi++) {
const mv = ALL_MOVES[P2_MOVES[mi]];
const nep = new Uint8Array(12);
for (let k = 0; k < 12; k++) nep[k] = ep[mv.ep[k]];
spMove[i * 10 + mi] = getSlicePerm(nep);
}
}
function buildPrune(nA, nB, moveA, moveB, stride, initA = 0, initB = 0) {
const size = nA * nB;
const dist = new Uint8Array(size);
dist.fill(255);
const q = new Int32Array(size);
let head = 0, tail = 0;
dist[initA * nB + initB] = 0;
q[tail++] = initA * nB + initB;
while (head < tail) {
const cur = q[head++];
const d = dist[cur] + 1;
const a = (cur / nB) | 0;
const b = cur % nB;
const aOff = a * stride, bOff = b * stride;
for (let m = 0; m < stride; m++) {
const na = moveA[aOff + m];
const nb = moveB[bOff + m];
const nxt = na * nB + nb;
if (dist[nxt] === 255) {
dist[nxt] = d;
q[tail++] = nxt;
}
}
}
return dist;
}
const pruneSliceTwist = buildPrune(N_SLICE, N_TWIST, sliceMove, twistMove, 18);
const pruneSliceFlip = buildPrune(N_SLICE, N_FLIP, sliceMove, flipMove, 18);
const pruneSpCp = buildPrune(N_SP, N_CP, spMove, cpMove, 10);
const pruneSpEp8 = buildPrune(N_SP, N_EP8, spMove, ep8Move, 10);
function rotateFacelets120(str) {
const out = new Array(54);
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out[U1 + c * 3 + (2 - r)] = str[F1 + r * 3 + c];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out[R1 + (2 - r) * 3 + (2 - c)] = str[U1 + r * 3 + c];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out[F1 + c * 3 + (2 - r)] = str[R1 + r * 3 + c];
for (let i = 0; i < 9; i++) out[L1 + i] = str[D1 + i];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out[B1 + (2 - c) * 3 + r] = str[L1 + r * 3 + c];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out[D1 + c * 3 + (2 - r)] = str[B1 + r * 3 + c];
return out.join("");
}
const AXIS_FACE_MAP = [
[0, 1, 2, 3, 4, 5],
[2, 0, 1, 5, 3, 4],
[1, 2, 0, 4, 5, 3],
];
function relabelFacelets(str, axis) {
if (axis === 0) return str;
let cur = str;
for (let a = 0; a < axis; a++) cur = rotateFacelets120(cur);
const remap = {
[cur[U5]]: "U", [cur[R5]]: "R", [cur[F5]]: "F",
[cur[D5]]: "D", [cur[L5]]: "L", [cur[B5]]: "B",
};
let res = "";
for (let i = 0; i < 54; i++) res += remap[cur[i]];
return res;
}
function solveOrientation(cubie, maxTotalInit, nodeBudget) {
const tw0 = getTwist(cubie.co);
const fl0 = getFlip(cubie.eo);
const sl0 = getSlice(cubie.ep);
const cp0 = getPerm(cubie.cp, 8);
const ep8_0 = getPerm(cubie.ep.slice(0, 8), 8);
const sp0 = getSlicePerm(cubie.ep);
let bestLen = maxTotalInit;
let bestMoves = null;
let nodes = 0;
const p1Moves = new Int32Array(16);
const p2Moves = new Int32Array(24);
function searchP2(cp, ep8, sp, depth, maxD, lastFace) {
if (nodes++ > nodeBudget) return false;
const h = Math.max(pruneSpCp[sp * N_CP + cp], pruneSpEp8[sp * N_EP8 + ep8]);
if (h > maxD - depth) return false;
if (depth === maxD) {
if (cp === 0 && ep8 === 0 && sp === 0) return true;
return false;
}
const cpOff = cp * 10, ep8Off = ep8 * 10, spOff = sp * 10;
for (let mi = 0; mi < 10; mi++) {
const m = P2_MOVES[mi];
const f = (m / 3) | 0;
if (f === lastFace || (lastFace >= 0 && lastFace - f === 3)) continue;
p2Moves[depth] = m;
if (searchP2(cpMove[cpOff + mi], ep8Move[ep8Off + mi], spMove[spOff + mi], depth + 1, maxD, f)) {
return true;
}
if (nodes > nodeBudget) return false;
}
return false;
}
function applyP1AndStartP2(d1) {
if (d1 >= bestLen) return;
let cur = {
cp: Uint8Array.from(cubie.cp),
co: Uint8Array.from(cubie.co),
ep: Uint8Array.from(cubie.ep),
eo: Uint8Array.from(cubie.eo),
};
for (let i = 0; i < d1; i++) {
const mv = ALL_MOVES[p1Moves[i]];
cur = mulCubie(cur.cp, cur.co, cur.ep, cur.eo, mv.cp, mv.co, mv.ep, mv.eo);
}
const cp = getPerm(cur.cp, 8);
const ep8 = getPerm(cur.ep.slice(0, 8), 8);
const sp = getSlicePerm(cur.ep);
const h2 = Math.max(pruneSpCp[sp * N_CP + cp], pruneSpEp8[sp * N_EP8 + ep8]);
if (d1 + h2 >= bestLen) return;
const lastFace1 = d1 > 0 ? ((p1Moves[d1 - 1] / 3) | 0) : -1;
const maxD2 = bestLen - 1 - d1;
for (let d2 = h2; d2 <= maxD2; d2++) {
if (nodes > nodeBudget) break;
if (searchP2(cp, ep8, sp, 0, d2, lastFace1)) {
bestLen = d1 + d2;
bestMoves = [];
for (let i = 0; i < d1; i++) bestMoves.push(p1Moves[i]);
for (let i = 0; i < d2; i++) bestMoves.push(p2Moves[i]);
break;
}
}
}
function searchP1(tw, fl, sl, depth, maxD1, lastFace) {
if (nodes++ > nodeBudget) return;
const h = Math.max(pruneSliceTwist[sl * N_TWIST + tw], pruneSliceFlip[sl * N_FLIP + fl]);
if (h > maxD1 - depth) return;
if (depth === maxD1) {
if (tw === 0 && fl === 0 && sl === 0) {
applyP1AndStartP2(maxD1);
}
return;
}
const twOff = tw * 18, flOff = fl * 18, slOff = sl * 18;
for (let m = 0; m < 18; m++) {
const f = (m / 3) | 0;
if (f === lastFace || (lastFace >= 0 && lastFace - f === 3)) continue;
p1Moves[depth] = m;
searchP1(twistMove[twOff + m], flipMove[flOff + m], sliceMove[slOff + m], depth + 1, maxD1, f);
if (nodes > nodeBudget || depth + 1 >= bestLen) break;
}
}
for (let d1 = 0; d1 < Math.min(13, bestLen); d1++) {
if (nodes > nodeBudget) break;
searchP1(tw0, fl0, sl0, 0, d1, -1);
}
return bestMoves;
}
function solveCube(faceletsStr) {
let bestSeq = null;
let bestLen = 99;
const NODE_BUDGET = 4000000;
for (let axis = 0; axis < 3; axis++) {
const rotStr = relabelFacelets(faceletsStr, axis);
const cubie = parseFacelets(rotStr);
const faceMap = AXIS_FACE_MAP[axis];
const m1 = solveOrientation(cubie, bestLen, NODE_BUDGET);
if (m1 && m1.length < bestLen) {
bestLen = m1.length;
bestSeq = m1.map((m) => {
const f = faceMap[(m / 3) | 0];
const p = m % 3;
return FACE_NAMES[f] + POW_NAMES[p];
});
}
const inv = invCubie(cubie.cp, cubie.co, cubie.ep, cubie.eo);
const m2 = solveOrientation(inv, bestLen, NODE_BUDGET);
if (m2 && m2.length < bestLen) {
bestLen = m2.length;
bestSeq = m2.slice().reverse().map((m) => {
const f = faceMap[(m / 3) | 0];
const p = (2 - (m % 3));
return FACE_NAMES[f] + POW_NAMES[p];
});
}
}
return bestSeq ? bestSeq.join(" ") : "";
}
function main() {
const inputDir = process.env.INPUT_DIR || "/input";
const outputDir = process.env.OUTPUT_DIR || "/output";
if (!fs.existsSync(inputDir)) return;
const entries = fs.readdirSync(inputDir, { withFileTypes: true })
.filter((d) => d.isDirectory())
.map((d) => d.name)
.sort();
for (const id of entries) {
const cubePath = path.join(inputDir, id, "cube.txt");
if (!fs.existsSync(cubePath)) continue;
const str = fs.readFileSync(cubePath, "utf8").trim();
const sol = solveCube(str);
const outSub = path.join(outputDir, id);
fs.mkdirSync(outSub, { recursive: true });
fs.writeFileSync(path.join(outSub, "solution.txt"), sol + "\n", "utf8");
}
}
main();
