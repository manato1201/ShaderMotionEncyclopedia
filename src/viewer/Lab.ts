/* ラボ: カメラ・ライト・仕上げと、シェーダー項目の uniform を動かして違いを試す。
   「元と比べる」は押している間だけ初期値で描く。「設定をコピー」は JSON。ダブルクリックでその項目だけ初期値へ。 */
import { TONES, type Tone } from "../kit/post";
import { button, copyText, el, segmented } from "../ui/dom";
import { LAB_DEFAULTS, LAB_GROUPS, LAB_SPECS, type LabState } from "./lab-spec";
import type { Viewer } from "./Viewer";

type Row = { input: HTMLInputElement; out: HTMLOutputElement; sync(): void };

function slider(
  label: string,
  min: number,
  max: number,
  step: number,
  get: () => number,
  set: (v: number) => void,
  def: number,
  format: (v: number) => string,
): { row: HTMLElement } & Row {
  const row = el("label", "lab-row");
  const name = el("span", "lab-name", label);
  const input = el("input", "lab-range");
  input.type = "range";
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  const out = el("output", "lab-value mono");
  const sync = () => {
    const v = get();
    input.value = String(v);
    out.value = format(v);
    input.style.setProperty("--p", `${((v - min) / (max - min)) * 100}%`);
    row.classList.toggle("is-changed", Math.abs(v - def) > step / 2);
  };
  input.addEventListener("input", () => { set(Number(input.value)); sync(); });
  input.addEventListener("dblclick", () => { set(def); sync(); });
  input.title = "ダブルクリックで初期値";
  row.append(name, input, out);
  sync();
  return { row, input, out, sync };
}

export function createLab(v: Viewer, itemId: string): { root: HTMLElement; sync(): void; dispose(): void } {
  const root = el("section", "lab panel");
  root.dataset.node = "lab";
  root.dataset.title = "LAB · ラボ";
  root.setAttribute("aria-label", "ラボ");
  const head = el("div", "lab-head");
  const title = el("h3", "lab-title");
  title.append(el("span", "mono lab-mark", "LAB"), el("span", null, "値を動かして違いを試す"));
  const hold = button({ label: "元と比べる(押している間)", text: "元と比べる", cls: "btn btn--ghost" });
  const press = (on: boolean) => { v.setCompareOriginal(on); hold.classList.toggle("is-active", on); };
  hold.addEventListener("pointerdown", () => press(true));
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) hold.addEventListener(ev, () => press(false));
  hold.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); press(true); } });
  hold.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); press(false); } });
  hold.addEventListener("blur", () => press(false));
  const status = el("span", "lab-status", "");
  status.setAttribute("role", "status");
  const copy = button({
    label: "設定をコピー", text: "設定をコピー", cls: "btn btn--ghost",
    onClick: async () => {
      const uniforms = Object.fromEntries(v.uniforms.map((u) => [u.key, v.uniformValue(u.key)]));
      const json = JSON.stringify({ item: itemId, lab: v.lab, ...(v.uniforms.length ? { uniforms } : {}) }, null, 2);
      status.textContent = (await copyText(json)) ? "コピーしました" : "コピーできませんでした";
      window.setTimeout(() => (status.textContent = ""), 1800);
    },
  });
  const reset = button({ label: "リセット", text: "リセット", cls: "btn btn--ghost", onClick: () => { v.resetLab(); sync(); } });
  const actions = el("div", "lab-actions");
  actions.append(status, hold, copy, reset);
  head.append(title, actions);

  const grid = el("div", "lab-grid");
  const rows: Row[] = [];
  let tone: ReturnType<typeof segmented<Tone>> | null = null;
  for (const g of LAB_GROUPS) {
    const col = el("div", "lab-col");
    col.append(el("p", "lab-group mono", g.label));
    for (const s of LAB_SPECS.filter((x) => x.group === g.id)) {
      const r = slider(s.label, s.min, s.max, s.step, () => v.lab[s.key], (x) => v.setLab({ [s.key]: x } as Partial<LabState>), v.labBase[s.key], s.format);
      rows.push(r);
      col.append(r.row);
    }
    if (g.id === "finish") {
      const tr = el("div", "lab-row lab-row--tone");
      tr.append(el("span", "lab-name", "色調"));
      tone = segmented<Tone>("色調", TONES, v.lab.tone, (t) => { v.setLab({ tone: t }); tone?.set(t); }, "seg seg--small seg--wrap");
      tr.append(tone.root);
      col.append(tr);
    }
    grid.append(col);
  }
  if (v.uniforms.length) {
    const col = el("div", "lab-col lab-col--uniforms");
    col.append(el("p", "lab-group mono", "シェーダーの uniform"));
    for (const u of v.uniforms) {
      const digits = u.digits ?? 2;
      const r = slider(u.label, u.min, u.max, u.step, () => v.uniformValue(u.key), (x) => v.setUniform(u.key, x), u.value, (x) => x.toFixed(digits));
      r.row.title = u.key;
      const key = el("code", "lab-key", u.key);
      r.row.querySelector(".lab-name")?.append(key);
      rows.push(r);
      col.append(r.row);
    }
    grid.append(col);
  }
  const note = el(
    "p",
    "lab-note",
    "画角は被写体の大きさを保ったまま変わります(カメラが前後に動きます)。アングルは見ている点を中心にカメラを回します。スライダーはダブルクリックで初期値に戻ります。",
  );
  root.append(head, grid, note);

  function sync(): void {
    for (const r of rows) r.sync();
    tone?.set(v.lab.tone);
  }
  const off = v.on("state", () => {
    // 外からの変更(リセットなど)を反映。値が同じなら何もしない
    tone?.set(v.lab.tone);
  });
  return { root, sync, dispose: off };
}

export { LAB_DEFAULTS };
