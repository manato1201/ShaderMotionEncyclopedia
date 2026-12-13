/* ビューア: 1 つのデモを 1 枚のキャンバスに描く。
   視点(カメラ視点 / 舞台裏 / 並べる)・比較(off / on / 左右)・時間(再生・シーク・速度)・ラボ・HUD・破棄を受け持つ。
   絵は「時間 t と比較の状態」だけで決まる。舞台裏のカメラ操作は撮影カメラに影響しない。 */
import * as THREE from "three";
import type { Demo, DemoInstance, LabUniform, Stage } from "../demos/types";
import type { Hud } from "../kit/hud";
import { createMaterials } from "../kit/materials";
import { clamp, deg, mod, rad } from "../kit/math";
import { Post, type Pane } from "../kit/post";
import { createProps } from "../kit/props";
import { Studio } from "../kit/studio";
import { STAGE } from "../kit/theme";
import { Backstage, PATH_MAX } from "./Backstage";
import { LAB_DEFAULTS, type LabState } from "./lab-spec";

export type ViewMode = "camera" | "backstage" | "side";
export type CompareMode = "off" | "on" | "split";
export type ViewerMode = "full" | "embed" | "poster";

export type ViewerOptions = {
  mode: ViewerMode;
  loop: number;
  compareLabels: { off: string; on: string };
  title: string;
  reducedMotion: boolean;
  /** 窓の最大の高さ(CSS px) */
  maxHeight?: () => number;
  /** poster のときの大きさ(CSS px) */
  posterSize?: { w: number; h: number };
  /** シェーダーのエラーを受け取る(検証用) */
  onShaderError?: (msg: string) => void;
};

/** 選択の輪郭線の型を描くレイヤー(主役の物だけをこのレイヤーにも載せる) */
export const SELECT_LAYER = 2;
const SVG_NS = "http://www.w3.org/2000/svg";
/** 軸のギズモ(X/Y/Z)の色 */
const GIZMO_AXES: [label: string, color: string, v: THREE.Vector3][] = [
  ["X", STAGE.axes.x, new THREE.Vector3(1, 0, 0)],
  ["Y", "#6fa8ff", new THREE.Vector3(0, 1, 0)],
  ["Z", STAGE.axes.z, new THREE.Vector3(0, 0, 1)],
];

type PaneEl = {
  root: HTMLDivElement; view: HTMLSpanElement; tag: HTMLSpanElement; lines: HTMLDivElement; badge: HTMLSpanElement; cam: HTMLSpanElement;
  gizmo: { lines: SVGLineElement[]; dots: SVGGElement[] };
};

type PaneLayout = { kind: "shot" | "backstage"; x: number; y: number; w: number; h: number };

type ViewerEvents = { time: number; state: void; lost: void };

/** 開いているビューアの数と、最後に破棄したときの残り(検証用) */
export const viewerStats = {
  live: 0,
  created: 0,
  lastDispose: null as null | { geometries: number; textures: number; programs: number },
};

const GAP = 12;

export class Viewer {
  readonly root: HTMLDivElement;
  readonly canvas: HTMLCanvasElement;
  readonly renderer: THREE.WebGLRenderer;
  readonly loop: number;
  readonly uniforms: LabUniform[];
  t = 0;
  playing = false;
  speed = 1;
  view: ViewMode = "camera";
  compare: CompareMode = "on";
  /** 左右比較の境目(撮影の窓の中の 0..1) */
  split = 0.5;
  lab: LabState = { ...LAB_DEFAULTS };
  /** ラボの初期値(全体の初期値+この項目だけの初期値) */
  labBase: LabState = { ...LAB_DEFAULTS };
  private labOverride: LabState | null = null;

  private readonly opts: ViewerOptions;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 120);
  private readonly target = new THREE.Vector3();
  private readonly base = { pos: new THREE.Vector3(), fov: 35, target: new THREE.Vector3() };
  private readonly post: Post;
  private readonly backstage: Backstage;
  private readonly maskMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  private hasSelection = false;
  private readonly tracked: { dispose(): void }[] = [];
  private studio: Studio | null = null;
  private demo!: DemoInstance;
  private readonly still: number;
  private panes: PaneLayout[] = [];
  private cssW = 1;
  private cssH = 1;
  private dprScale = 1;
  private raf = 0;
  private last = 0;
  private dirty = true;
  private visible = true;
  private disposed = false;
  private pathDirty = true;
  private pathTimer = 0;
  private frameTimes: number[] = [];
  private readonly listeners: { [K in keyof ViewerEvents]: Set<(v: ViewerEvents[K]) => void> } = {
    time: new Set(), state: new Set(), lost: new Set(),
  };
  private readonly ro: ResizeObserver | null = null;
  private readonly io: IntersectionObserver | null = null;
  private readonly overlay: HTMLDivElement;
  private paneEls: PaneEl[] = [];
  private hudCache = new Map<HTMLElement, string>();
  private readonly cleanup: (() => void)[] = [];

  private constructor(host: HTMLElement, demo: Demo, opts: ViewerOptions) {
    this.opts = opts;
    this.loop = opts.loop;
    this.still = clamp(demo.still, 0, opts.loop);
    this.t = this.still;

    this.root = document.createElement("div");
    this.root.className = `viewer viewer--${opts.mode}`;
    this.canvas = document.createElement("canvas");
    this.canvas.className = "viewer-canvas";
    this.canvas.setAttribute("role", "img");
    this.canvas.setAttribute("aria-label", `${opts.title} のデモ`);
    this.overlay = document.createElement("div");
    this.overlay.className = "viewer-overlay";
    this.root.append(this.canvas, this.overlay);
    host.append(this.root);

    // ここで失敗したら呼び出し側が静止画+説明に切り替える
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: opts.mode === "poster",
    });
    viewerStats.live++;
    viewerStats.created++;
    const r = this.renderer;
    r.setClearColor(0x000000, 0);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NoToneMapping;
    r.debug.checkShaderErrors = true;
    r.debug.onShaderError = (gl, program, vs, fs) => {
      const info = [gl.getProgramInfoLog(program), gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs)]
        .filter((s) => s && s.trim()).join("\n");
      opts.onShaderError?.(info || "シェーダーのコンパイル/リンクに失敗");
      console.error(`[shader] ${info}`);
    };
    const onLost = (e: Event) => { e.preventDefault(); this.emit("lost", undefined); };
    this.canvas.addEventListener("webglcontextlost", onLost);
    this.cleanup.push(() => this.canvas.removeEventListener("webglcontextlost", onLost));

    this.backstage = new Backstage();
    this.post = new Post(r);
    this.scene.add(this.backstage.group);

    // 舞台(デモへ渡す口)
    const track = <T extends { dispose(): void }>(x: T): T => { this.tracked.push(x); return x; };
    const mat = createMaterials(track);
    const S: Stage = {
      scene: this.scene,
      camera: this.camera,
      target: this.target,
      renderer: r,
      studio: (o) => {
        if (this.studio) return this.studio;
        this.studio = new Studio(this.scene, r, o);
        return this.studio;
      },
      mat,
      props: createProps(mat),
      track,
    };
    this.demo = demo.setup(S);
    // 主役の物(選択)を選択のレイヤーにも載せる。輪郭線はこのレイヤーだけを白で描いた型から作る
    for (const o of this.demo.select ?? []) {
      o.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) { c.layers.enable(SELECT_LAYER); this.hasSelection = true; }
      });
    }
    if (!this.studio) S.studio();
    this.uniforms = this.demo.uniforms ?? [];
    this.labBase = { ...LAB_DEFAULTS, ...(this.demo.lab ?? {}) };
    this.lab = { ...this.labBase };
    this.base.pos.copy(this.camera.position);
    this.base.fov = this.camera.fov;
    this.base.target.copy(this.target);

    if (opts.mode === "poster") {
      const s = opts.posterSize ?? { w: 960, h: 600 };
      this.root.style.width = `${s.w}px`;
      this.layout(s.w);
    } else {
      this.ro = new ResizeObserver(() => this.layout());
      this.ro.observe(this.root);
      this.io = new IntersectionObserver((es) => {
        this.visible = es.some((e) => e.isIntersecting);
        if (this.visible) this.dirty = true;
      });
      this.io.observe(this.root);
      this.layout();
      const onVis = () => { if (!document.hidden) { this.last = performance.now(); this.dirty = true; } };
      document.addEventListener("visibilitychange", onVis);
      this.cleanup.push(() => document.removeEventListener("visibilitychange", onVis));
      this.playing = !opts.reducedMotion;
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  /** WebGL が使えないときは例外。呼び出し側で静止画に切り替える */
  static create(host: HTMLElement, demo: Demo, opts: ViewerOptions): Viewer {
    return new Viewer(host, demo, opts);
  }

  /* ---------------- 状態の変更 ---------------- */
  on<K extends keyof ViewerEvents>(k: K, cb: (v: ViewerEvents[K]) => void): () => void {
    this.listeners[k].add(cb);
    return () => this.listeners[k].delete(cb);
  }
  private emit<K extends keyof ViewerEvents>(k: K, v: ViewerEvents[K]): void {
    for (const cb of this.listeners[k]) cb(v);
  }
  private changed(): void {
    this.dirty = true;
    this.emit("state", undefined);
  }

  play(): void { this.playing = true; this.last = performance.now(); this.changed(); }
  pause(): void { this.playing = false; this.changed(); }
  toggle(): void { if (this.playing) this.pause(); else this.play(); }
  seek(t: number): void {
    this.t = mod(Number.isFinite(t) ? t : 0, this.loop);
    this.dirty = true;
    this.emit("time", this.t);
  }
  /** コマ送り(1/30 秒) */
  step(dir: 1 | -1): void { this.pause(); this.seek(this.t + dir / 30); }
  restart(): void { this.seek(0); }
  setSpeed(s: number): void { this.speed = s; this.changed(); }
  setView(v: ViewMode): void {
    if (v === this.view) return;
    this.view = v;
    this.layout();
    this.changed();
  }
  setCompare(c: CompareMode): void {
    if (c === this.compare) return;
    this.compare = c;
    this.pathDirty = true;
    this.buildOverlay();
    this.changed();
  }
  setLab(patch: Partial<LabState>): void {
    const camChanged = ["lens", "yaw", "pitch"].some((k) => k in patch);
    this.lab = { ...this.lab, ...patch };
    if (camChanged) this.schedulePath();
    this.changed();
  }
  /** 「元と比べる」: 押している間だけ初期値で描く */
  setCompareOriginal(on: boolean): void {
    this.labOverride = on ? { ...this.labBase } : null;
    for (const u of this.uniforms) u.apply(on ? u.value : (this.uniformValues.get(u.key) ?? u.value));
    this.schedulePath();
    this.changed();
  }
  private readonly uniformValues = new Map<string, number>();
  setUniform(key: string, v: number): void {
    const u = this.uniforms.find((x) => x.key === key);
    if (!u || !Number.isFinite(v)) return;
    const val = clamp(v, u.min, u.max);
    this.uniformValues.set(key, val);
    u.apply(val);
    this.changed();
  }
  uniformValue(key: string): number {
    const u = this.uniforms.find((x) => x.key === key);
    return this.uniformValues.get(key) ?? u?.value ?? 0;
  }
  /** この項目だけのラボの初期値 */
  get labOverrides(): Partial<LabState> {
    return this.demo.lab ?? {};
  }
  /** 次の項目へ持ち越すラボの値。この項目だけの初期値のまま触っていない値は、全体の初期値に戻す */
  labForNext(): LabState {
    const lab = { ...this.lab } as Record<string, unknown>;
    const ov = this.labOverrides as Record<string, unknown>;
    for (const k of Object.keys(ov)) if (lab[k] === ov[k]) lab[k] = (LAB_DEFAULTS as Record<string, unknown>)[k];
    return lab as LabState;
  }
  resetLab(): void {
    this.lab = { ...this.labBase };
    this.uniformValues.clear();
    for (const u of this.uniforms) u.apply(u.value);
    this.schedulePath();
    this.changed();
  }
  private schedulePath(): void {
    window.clearTimeout(this.pathTimer);
    this.pathTimer = window.setTimeout(() => { this.pathDirty = true; this.dirty = true; }, 120);
  }

  /* ---------------- 配置 ---------------- */
  private layout(forceW?: number): void {
    if (this.disposed) return;
    const W = Math.max(200, Math.floor(forceW ?? this.root.clientWidth));
    const maxH = this.opts.maxHeight?.() ?? Infinity;
    const panes: PaneLayout[] = [];
    let H: number;
    if (this.opts.mode === "poster") {
      const s = this.opts.posterSize ?? { w: 960, h: 600 };
      H = s.h;
      panes.push({ kind: "shot", x: 0, y: 0, w: W, h: H });
    } else if (this.view === "side") {
      if (W >= 720) {
        const pw = (W - GAP) / 2;
        const ph = Math.min(Math.round((pw * 10) / 16), maxH);
        H = ph;
        panes.push({ kind: "shot", x: 0, y: 0, w: pw, h: ph }, { kind: "backstage", x: pw + GAP, y: 0, w: pw, h: ph });
      } else {
        const ph = Math.round((W * 9) / 16);
        H = ph * 2 + GAP;
        panes.push({ kind: "shot", x: 0, y: 0, w: W, h: ph }, { kind: "backstage", x: 0, y: ph + GAP, w: W, h: ph });
      }
    } else {
      let w = W, h = Math.round((W * 9) / 16);
      if (this.opts.mode === "embed") h = Math.round((W * 10) / 16);
      if (h > maxH) { h = Math.floor(maxH); w = Math.round((h * 16) / 9); }
      H = h;
      panes.push({ kind: this.view === "backstage" ? "backstage" : "shot", x: Math.round((W - w) / 2), y: 0, w, h });
    }
    this.cssW = W;
    this.cssH = H;
    this.panes = panes;
    this.root.style.height = `${H}px`;
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * this.dprScale;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(W, H, true);
    const sz = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.post.setSize(sz.x, sz.y);
    this.buildOverlay();
    this.dirty = true;
  }

  private buildOverlay(): void {
    const ov = this.overlay;
    ov.replaceChildren();
    this.paneEls = [];
    this.hudCache.clear();
    const showHud = this.opts.mode !== "poster";
    for (const p of this.panes) {
      const root = document.createElement("div");
      root.className = `pane pane--${p.kind}`;
      Object.assign(root.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.w}px`, height: `${p.h}px` });
      // ビューポートの見出し(DCC の画面の左上の「どの視点か」)
      const view = document.createElement("span");
      view.className = "pane-view";
      view.textContent = p.kind === "shot" ? "CAMERA · PERSP" : "ORBIT · PERSP";
      const tag = document.createElement("span");
      tag.className = "pane-tag";
      const lines = document.createElement("div");
      lines.className = "pane-lines";
      const badge = document.createElement("span");
      badge.className = "pane-badge";
      const cam = document.createElement("span");
      cam.className = "pane-cam";
      cam.textContent = "CAM";
      cam.hidden = true;
      const gizmo = this.makeGizmo();
      if (showHud) root.append(view, tag, lines, gizmo.svg);
      if (showHud && this.opts.mode === "full") root.append(badge);
      if (p.kind === "backstage") {
        root.append(cam);
        root.classList.add("is-draggable");
        root.setAttribute("aria-label", "舞台裏ビュー(ドラッグで回転・ホイールで拡大縮小)");
        this.backstage.attach(root, () => { this.dirty = true; });
      }
      if (p.kind === "shot" && this.compare === "split" && this.opts.mode === "full") {
        this.makeDivider(root);
      }
      ov.append(root);
      this.paneEls.push({ root, view, tag, lines, badge, cam, gizmo });
    }
  }

  private makeDivider(pane: HTMLDivElement): HTMLDivElement {
    const d = document.createElement("div");
    d.className = "split";
    d.style.left = `${this.split * 100}%`;
    const l = document.createElement("span");
    l.className = "split-label split-label--off";
    l.textContent = this.opts.compareLabels.off;
    const rr = document.createElement("span");
    rr.className = "split-label split-label--on";
    rr.textContent = this.opts.compareLabels.on;
    const knob = document.createElement("button");
    knob.type = "button";
    knob.className = "split-knob";
    knob.setAttribute("aria-label", "比較の境目(左右キーで動かす)");
    d.append(l, rr, knob);
    const move = (clientX: number) => {
      const r = pane.getBoundingClientRect();
      this.split = clamp((clientX - r.left) / r.width, 0.08, 0.92);
      d.style.left = `${this.split * 100}%`;
      this.dirty = true;
    };
    knob.addEventListener("pointerdown", (e) => {
      knob.setPointerCapture(e.pointerId);
      const mv = (ev: PointerEvent) => move(ev.clientX);
      const up = () => { knob.removeEventListener("pointermove", mv); knob.removeEventListener("pointerup", up); };
      knob.addEventListener("pointermove", mv);
      knob.addEventListener("pointerup", up);
    });
    knob.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        e.stopPropagation();
        this.split = clamp(this.split + (e.key === "ArrowLeft" ? -0.05 : 0.05), 0.08, 0.92);
        d.style.left = `${this.split * 100}%`;
        this.dirty = true;
      }
    });
    pane.append(d);
    return d;
  }

  /* ---------------- 描画 ---------------- */
  private readonly frame = (now: number): void => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(now - this.last, 100) / 1000;
    this.last = now;
    if (this.playing && !document.hidden) {
      this.t = mod(this.t + dt * this.speed, this.loop);
      this.dirty = true;
      this.emit("time", this.t);
      this.watchQuality(dt);
    }
    if (this.backstage.tick()) this.dirty = true;
    if (this.dirty && this.visible && !document.hidden) {
      this.dirty = false;
      this.renderFrame();
    }
  };

  /** 遅い端末では解像度を段階的に下げる */
  private watchQuality(dt: number): void {
    this.frameTimes.push(dt);
    if (this.frameTimes.length < 90) return;
    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.frameTimes = [];
    if (avg > 1 / 38 && this.dprScale > 0.6) {
      this.dprScale = Math.max(0.6, this.dprScale * 0.8);
      this.layout();
    }
  }

  private get activeLab(): LabState {
    return this.labOverride ?? this.lab;
  }

  /** 時間 t・比較の状態でシーンを決め、撮影カメラにラボの補正を掛ける */
  private prepare(on: boolean, aspect: number): void {
    const cam = this.camera;
    cam.position.copy(this.base.pos);
    cam.fov = this.base.fov;
    // update が画面座標のマスク等で aspect を読むので、update の前に今の窓の aspect にしておく
    // (後だと初回や窓の切り替え直後だけ古い aspect で絵が決まり、同じ t でも絵が変わる)
    cam.aspect = aspect;
    this.target.copy(this.base.target);
    this.demo.update(this.t, on);
    this.applyCameraLab(aspect);
  }
  private applyCameraLab(aspect: number): void {
    const cam = this.camera, L = this.activeLab;
    const off = cam.position.clone().sub(this.target);
    if (off.lengthSq() < 1e-8) off.set(0, 0, 1);
    const sph = new THREE.Spherical().setFromVector3(off);
    sph.theta += rad(L.yaw);
    sph.phi = clamp(sph.phi - rad(L.pitch), 0.06, Math.PI - 0.06);
    const f0 = rad(clamp(cam.fov, 1, 170));
    const f1 = clamp(2 * Math.atan(Math.tan(f0 / 2) / L.lens), rad(4), rad(120));
    sph.radius *= Math.tan(f0 / 2) / Math.tan(f1 / 2);
    cam.position.setFromSpherical(sph).add(this.target);
    if (cam.position.y < 0.05) cam.position.y = 0.05;
    cam.fov = deg(f1);
    cam.aspect = aspect;
    cam.lookAt(this.target);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }

  private rebuildPath(aspect: number): void {
    const on = this.compare !== "off";
    const keep = this.t;
    const pts: THREE.Vector3[] = [];
    const n = PATH_MAX - 1;
    for (let i = 0; i <= n; i++) {
      this.t = (i / n) * this.loop * 0.9999;
      this.prepare(on, aspect);
      pts.push(this.camera.position.clone());
    }
    this.t = keep;
    // 動かないカメラは通り道を出さない
    const moved = pts.some((p) => p.distanceToSquared(pts[0]!) > 1e-6);
    this.backstage.setPath(moved ? pts : []);
    this.pathDirty = false;
  }

  private autoBackstage(): void {
    const custom = this.demo.backstage;
    if (custom) { this.backstage.place(custom.position, custom.target); return; }
    const box = new THREE.Box3();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && o.name !== "floor" && o.layers.test(this.camera.layers)) box.expandByObject(m);
    });
    box.expandByPoint(this.camera.position);
    const c = box.getCenter(new THREE.Vector3());
    const r = Math.max(2, box.getSize(new THREE.Vector3()).length() * 0.5);
    const pos = c.clone().add(new THREE.Vector3(-1.1, 0.85, 0.9).normalize().multiplyScalar(r * 2.1));
    this.backstage.place(pos, c);
  }

  private renderRegion(cam: THREE.Camera, x: number, y: number, w: number, h: number): void {
    this.renderRegionScissor(cam, { x, y, w, h }, x, w);
  }

  /** 選択の型: 主役の物だけを白で描く(背景・霧・影は描かない)。輪郭線は仕上げで縁から作る */
  private renderMask(cam: THREE.Camera, g: { x: number; y: number; w: number; h: number }, x: number, w: number): void {
    if (!this.hasSelection) return;
    const m = this.post.maskRT, sc = this.scene, r = this.renderer;
    m.viewport.set(g.x, g.y, g.w, g.h);
    m.scissor.set(x, g.y, w, g.h);
    m.scissorTest = true;
    const bg = sc.background, fog = sc.fog, layers = cam.layers.mask, auto = r.shadowMap.autoUpdate;
    sc.background = null;
    sc.fog = null;
    sc.overrideMaterial = this.maskMat;
    cam.layers.set(SELECT_LAYER);
    r.shadowMap.autoUpdate = false;
    r.setRenderTarget(m);
    r.render(sc, cam);
    r.shadowMap.autoUpdate = auto;
    cam.layers.mask = layers;
    sc.overrideMaterial = null;
    sc.background = bg;
    sc.fog = fog;
  }

  renderFrame(): void {
    if (this.disposed) return;
    const r = this.renderer;
    const L = this.activeLab;
    this.studio?.setLab(L.lightDir, L.lightPower);
    const { w: BW, h: BH } = this.post.size;
    const sx = BW / this.cssW, sy = BH / this.cssH;
    const rt = this.post.sceneRT;
    rt.scissorTest = false;
    rt.viewport.set(0, 0, BW, BH);
    r.setRenderTarget(rt);
    r.setClearColor(0x000000, 1);
    r.clear();
    const mk = this.post.maskRT;
    mk.scissorTest = false;
    mk.viewport.set(0, 0, BW, BH);
    r.setRenderTarget(mk);
    r.setClearColor(0x000000, 1);
    r.clear();
    const shotPane = this.panes.find((p) => p.kind === "shot");
    const shotAspect = shotPane ? shotPane.w / shotPane.h : 16 / 9;
    const gl = (p: PaneLayout) => ({
      x: Math.round(p.x * sx), y: Math.round(BH - (p.y + p.h) * sy), w: Math.round(p.w * sx), h: Math.round(p.h * sy),
    });
    const postPanes: Pane[] = [];
    let focus = 5;
    const huds: (Hud & { badge?: string })[] = [];

    for (const p of this.panes) {
      const g = gl(p);
      if (p.kind === "shot") {
        if (this.compare === "split") {
          const cut = Math.round(g.w * this.split);
          this.prepare(false, g.w / g.h);
          this.renderRegionScissor(this.camera, g, g.x, cut);
          this.prepare(true, g.w / g.h);
          this.renderRegionScissor(this.camera, g, g.x + cut, g.w - cut);
        } else {
          this.prepare(this.compare === "on", g.w / g.h);
          this.renderRegion(this.camera, g.x, g.y, g.w, g.h);
        }
        focus = this.camera.position.distanceTo(this.target);
        const on = this.compare !== "off";
        const hud = this.demo.hud?.(this.t, on) ?? {};
        const state = this.compare === "split" ? "左右で比較" : this.compare === "on" ? this.opts.compareLabels.on : this.opts.compareLabels.off;
        huds.push({ tag: hud.tag ?? this.opts.title, lines: hud.lines ?? [], badge: `カメラ視点 · ${state}` });
        postPanes.push({ ...g, dof: true });
      } else {
        if (this.pathDirty) this.rebuildPath(shotAspect);
        this.prepare(this.compare !== "off", shotAspect);
        const f = this.camera.position.distanceTo(this.target);
        this.backstage.sync(this.camera, f);
        this.autoBackstage();
        this.backstage.camera.aspect = g.w / g.h;
        this.backstage.camera.updateProjectionMatrix();
        this.renderRegion(this.backstage.camera, g.x, g.y, g.w, g.h);
        huds.push({
          tag: "舞台裏",
          lines: [`FOV ${this.camera.fov.toFixed(1)}°`, `DIST ${f.toFixed(2)}`],
          badge: "ドラッグで回転 · ホイールで拡大縮小",
        });
        postPanes.push({ ...g, dof: false });
      }
    }
    // 撮影カメラの near/far(ボケの深度の換算用)。最後に prepare した状態と同じ
    const camInfo = { near: this.camera.near, far: this.camera.far, focus };
    this.post.render(
      { ...L, bloom: L.bloom },
      postPanes,
      camInfo,
      Math.floor(this.t * 24),
      (this.opts.mode === "poster" ? 0 : STAGE.radius) * sx,
      // 選択の輪郭線の太さ(CSS で 2px。代表コマは縮めて見せるので太め)
      this.hasSelection ? (this.opts.mode === "poster" ? 3 : 2 * sx) : 0,
    );
    this.drawHud(huds);
  }

  private renderRegionScissor(cam: THREE.Camera, g: { x: number; y: number; w: number; h: number }, x: number, w: number): void {
    const rt = this.post.sceneRT;
    rt.viewport.set(g.x, g.y, g.w, g.h);
    rt.scissor.set(x, g.y, w, g.h);
    rt.scissorTest = true;
    this.renderer.setRenderTarget(rt);
    this.renderer.render(this.scene, cam);
    this.renderMask(cam, g, x, w);
  }

  /** 軸のギズモ(DCC の画面の右上の X/Y/Z)。カメラの向きに合わせて毎コマ描き直す */
  private makeGizmo(): { svg: SVGSVGElement; lines: SVGLineElement[]; dots: SVGGElement[] } {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "pane-gizmo");
    svg.setAttribute("viewBox", "-30 -30 60 60");
    svg.setAttribute("aria-hidden", "true");
    const lines: SVGLineElement[] = [];
    const dots: SVGGElement[] = [];
    for (const [label, color] of GIZMO_AXES) {
      const l = document.createElementNS(SVG_NS, "line");
      l.setAttribute("stroke", color);
      l.setAttribute("stroke-width", "2");
      l.setAttribute("x1", "0");
      l.setAttribute("y1", "0");
      const g = document.createElementNS(SVG_NS, "g");
      const c = document.createElementNS(SVG_NS, "circle");
      c.setAttribute("r", "7");
      c.setAttribute("fill", color);
      const t = document.createElementNS(SVG_NS, "text");
      t.textContent = label;
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("dominant-baseline", "central");
      g.append(c, t);
      svg.append(l, g);
      lines.push(l);
      dots.push(g);
    }
    return { svg, lines, dots };
  }

  private readonly gizmoQ = new THREE.Quaternion();
  private readonly gizmoV = new THREE.Vector3();
  private drawGizmo(gz: PaneEl["gizmo"], cam: THREE.Camera): void {
    this.gizmoQ.copy(cam.quaternion).invert();
    GIZMO_AXES.forEach(([, , v], i) => {
      const p = this.gizmoV.copy(v).applyQuaternion(this.gizmoQ);
      const x = (p.x * 18).toFixed(1), y = (-p.y * 18).toFixed(1);
      gz.lines[i]!.setAttribute("x2", x);
      gz.lines[i]!.setAttribute("y2", y);
      gz.dots[i]!.setAttribute("transform", `translate(${x} ${y})`);
      gz.dots[i]!.style.opacity = p.z < -0.2 ? "0.55" : "1"; // 奥を向く軸は薄く
    });
  }

  /** HUD の数値: "FOV 35.3° · DIST 3.62" を「名前 | 値」の行に分ける(ビューポートの情報欄の形) */
  private drawRows(el: HTMLDivElement, lines: string[]): void {
    const key = lines.join("\n");
    if (this.hudCache.get(el) === key) return;
    this.hudCache.set(el, key);
    const rows: HTMLElement[] = [];
    for (const line of lines) {
      for (const part of line.split(" · ")) {
        const m = /^(\S+)\s+(.+)$/.exec(part.trim());
        const row = document.createElement("span");
        row.className = "hud-row";
        const k = document.createElement("span");
        k.className = "hud-k";
        const v = document.createElement("span");
        v.className = "hud-v";
        if (m) { k.textContent = m[1]!; v.textContent = m[2]!; } else { v.textContent = part; }
        row.append(k, v);
        rows.push(row);
      }
    }
    el.replaceChildren(...rows);
  }

  private setText(el: HTMLElement, s: string): void {
    if (this.hudCache.get(el) === s) return;
    this.hudCache.set(el, s);
    el.textContent = s;
  }

  private drawHud(huds: (Hud & { badge?: string })[]): void {
    this.paneEls.forEach((pe, i) => {
      const raw = huds[i];
      if (!raw) return;
      const kind = this.panes[i]?.kind ?? "shot";
      this.setText(pe.tag, raw.tag ?? "");
      this.drawRows(pe.lines, raw.lines ?? []);
      this.setText(pe.badge, raw.badge ?? "");
      this.drawGizmo(pe.gizmo, kind === "shot" ? this.camera : this.backstage.camera);
      if (this.panes[i]?.kind === "backstage") {
        const s = this.backstage.bodyScreen();
        pe.cam.hidden = !s;
        if (s) pe.cam.style.transform = `translate(${s.x * (this.panes[i]!.w)}px, ${s.y * this.panes[i]!.h}px)`;
      }
    });
  }

  /** 今の絵を画像に(poster 用) */
  snapshot(type = "image/webp", quality = 0.86): string {
    this.renderFrame();
    return this.canvas.toDataURL(type, quality);
  }

  /** 検証用: 今の絵を画素で読む(描いた直後に読む) */
  readPixels(): { w: number; h: number; data: Uint8Array } {
    this.renderFrame();
    const gl = this.renderer.getContext();
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    const data = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return { w, h, data };
  }

  /** 検証用: 舞台裏のカメラを動かす(ドラッグの代わり) */
  orbitBackstage(dx: number, dy: number): void {
    const c = this.backstage.camera;
    const off = c.position.clone();
    const sph = new THREE.Spherical().setFromVector3(off);
    sph.theta += dx;
    sph.phi = clamp(sph.phi + dy, 0.1, Math.PI / 2);
    c.position.setFromSpherical(sph);
    c.lookAt(0, 0, 0);
    this.dirty = true;
  }

  get stillTime(): number {
    return this.still;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.pathTimer);
    this.ro?.disconnect();
    this.io?.disconnect();
    for (const c of this.cleanup) c();
    for (const k of Object.keys(this.listeners) as (keyof ViewerEvents)[]) this.listeners[k].clear();
    this.demo.dispose?.();
    this.backstage.dispose();
    const textures = new Set<THREE.Texture>();
    this.scene.traverse((o) => {
      const light = o as THREE.DirectionalLight;
      if (light.isLight && light.shadow) light.shadow.dispose(); // 影の描画先(テクスチャ)を解放
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
      for (const mat of mats) {
        for (const v of Object.values(mat)) if (v && (v as THREE.Texture).isTexture) textures.add(v as THREE.Texture);
        const su = (mat as THREE.ShaderMaterial).uniforms;
        if (su) for (const u of Object.values(su)) if (u.value && (u.value as THREE.Texture).isTexture) textures.add(u.value);
        mat.dispose();
      }
    });
    for (const t of textures) t.dispose();
    for (const d of this.tracked) d.dispose();
    this.studio?.dispose();
    this.post.dispose();
    this.maskMat.dispose();
    this.scene.clear();
    const info = this.renderer.info;
    viewerStats.lastDispose = {
      geometries: info.memory.geometries,
      textures: info.memory.textures,
      programs: info.programs?.length ?? 0,
    };
    this.renderer.renderLists.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    viewerStats.live--;
    this.root.remove();
  }
}
