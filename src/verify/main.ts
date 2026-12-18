/* 検証用のページ(verify.html)。verify:render と posters がヘッドレス Chrome から呼ぶ。本番のビルドには入らない。
   - renderDemo: デモを実際のビューアで描き、シェーダーのエラーと画素の統計を返す
   - harness: モーション項目の GLSL(デモでは使わない分)を最小の舞台で描く
   - canary: わざと壊したシェーダーを描き、検出の仕組みが効いていることを確かめる
   - poster: 代表コマを画像にする */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ITEM_BY_ID, ITEMS } from "../data";
import { DEMO_IDS, loadDemo } from "../demos";
import type { Demo } from "../demos/types";
import { harnessSpec, splitStages, uniformDefaults } from "../kit/glsl";
import { LAB_SPECS, type LabState } from "../viewer/lab-spec";
import {
  Viewer,
  viewerStats,
  type CompareMode,
  type ViewMode,
} from "../viewer/Viewer";

type Stats = {
  mean: number;
  std: number;
  black: number;
  white: number;
  hash: number;
};
const errors: string[] = [];
window.addEventListener("error", (e) => errors.push(`error: ${e.message}`));
window.addEventListener("unhandledrejection", (e) =>
  errors.push(`rejection: ${String(e.reason)}`),
);
const origError = console.error.bind(console);
console.error = (...a: unknown[]) => {
  errors.push(`console.error: ${a.map(String).join(" ")}`);
  origError(...a);
};

/* GL の資源を数える(create と delete を数え、破棄の後に残った数を見る) */
const glLive = {
  textures: new Set<unknown>(),
  buffers: new Set<unknown>(),
  framebuffers: new Set<unknown>(),
};
function track(kind: keyof typeof glLive, create: string, del: string): void {
  const P = WebGL2RenderingContext.prototype as unknown as Record<
    string,
    (...a: unknown[]) => unknown
  >;
  const c = P[create]!,
    d = P[del]!;
  P[create] = function (this: unknown, ...a: unknown[]) {
    const x = c.apply(this, a);
    glLive[kind].add(x);
    return x;
  };
  P[del] = function (this: unknown, x: unknown) {
    glLive[kind].delete(x);
    return d.call(this, x);
  };
}
track("textures", "createTexture", "deleteTexture");
track("buffers", "createBuffer", "deleteBuffer");
track("framebuffers", "createFramebuffer", "deleteFramebuffer");
const glCounts = () => ({
  textures: glLive.textures.size,
  buffers: glLive.buffers.size,
  framebuffers: glLive.framebuffers.size,
});

const glslSources = import.meta.glob<string>("../../shaders/*.glsl", {
  query: "?raw",
  import: "default",
  eager: true,
});

function stats(px: { w: number; h: number; data: Uint8Array }): Stats {
  let n = 0,
    sum = 0,
    sum2 = 0,
    black = 0,
    white = 0,
    hash = 2166136261;
  const d = px.data;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3]!;
    if (a < 8) continue;
    const l = 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!;
    n++;
    sum += l;
    sum2 += l * l;
    if (l < 3) black++;
    if (l > 252) white++;
    if ((i & 1023) === 0)
      hash = Math.imul(
        hash ^ (d[i]! | (d[i + 1]! << 8) | (d[i + 2]! << 16)),
        16777619,
      );
  }
  const mean = n ? sum / n : 0;
  return {
    mean,
    std: n ? Math.sqrt(Math.max(0, sum2 / n - mean * mean)) : 0,
    black: n ? black / n : 1,
    white: n ? white / n : 0,
    hash: hash >>> 0,
  };
}

function host(w: number): HTMLDivElement {
  const h = document.createElement("div");
  h.style.width = `${w}px`;
  document.body.append(h);
  return h;
}

type RenderOpts = {
  times?: (number | "still")[];
  view?: ViewMode;
  compare?: CompareMode;
  lab?: "min" | "max" | "default";
  uniforms?: "min" | "max" | "default";
  width?: number;
};

async function renderDemo(id: string, o: RenderOpts = {}) {
  const item = ITEM_BY_ID.get(id);
  if (!item) throw new Error(`項目 ${id} がない`);
  const demo = await loadDemo(id);
  errors.length = 0;
  const shaderErrors: string[] = [];
  const h = host(o.width ?? 800);
  const gl0 = glCounts();
  const v = Viewer.create(h, demo, {
    mode: "full",
    loop: item.loop,
    compareLabels: item.compare,
    title: item.title,
    reducedMotion: true,
    onShaderError: (m) => shaderErrors.push(m),
  });
  v.pause();
  v.setView(o.view ?? "camera");
  v.setCompare(o.compare ?? "on");
  if (o.lab === "min" || o.lab === "max") {
    const patch: Partial<LabState> = {};
    for (const s of LAB_SPECS) patch[s.key] = o.lab === "min" ? s.min : s.max;
    patch.tone = o.lab === "min" ? "mono" : "faded";
    v.setLab(patch);
  }
  if (o.uniforms === "min" || o.uniforms === "max") {
    for (const u of v.uniforms)
      v.setUniform(u.key, o.uniforms === "min" ? u.min : u.max);
  }
  const times = (o.times ?? ["still"]).map((t) =>
    t === "still" ? v.stillTime : t,
  );
  const frames: (Stats & { t: number })[] = [];
  for (const t of times) {
    v.seek(t);
    frames.push({ t, ...stats(v.readPixels()) });
  }
  const uniformKeys = v.uniforms.map((u) => u.key);
  v.dispose();
  h.remove();
  const gl1 = glCounts();
  return {
    id,
    frames,
    shaderErrors,
    errors: [...errors],
    uniformKeys,
    dispose: viewerStats.lastDispose,
    live: viewerStats.live,
    // 破棄の後も消されずに残った GL の資源(Three.js の WebGLRenderer が最初に作る空のテクスチャ 4 枚などは
    // コンテキストごと捨てるので delete されない。項目や回数で増えなければよい)
    glLeft: {
      textures: gl1.textures - gl0.textures,
      buffers: gl1.buffers - gl0.buffers,
      framebuffers: gl1.framebuffers - gl0.framebuffers,
    },
  };
}

/** 決定性: 同じ t を 2 回描いて同じ絵か。舞台裏を回しても撮影の絵が変わらないか(Review Focus 2) */
async function determinism(id: string) {
  const item = ITEM_BY_ID.get(id)!;
  const demo = await loadDemo(id);
  const h = host(900);
  const v = Viewer.create(h, demo, {
    mode: "full",
    loop: item.loop,
    compareLabels: item.compare,
    title: item.title,
    reducedMotion: true,
  });
  v.pause();
  v.setLab({ grain: 0 });
  const t = item.loop * 0.37;
  v.seek(t);
  const a = v.readPixels().data.slice();
  v.seek(item.loop * 0.8);
  const other = v.readPixels().data.slice();
  v.seek(t);
  const b = v.readPixels().data.slice();
  // 並べる表示で、舞台裏を回してから同じ t の撮影の窓(左半分)を比べる
  v.setView("side");
  v.seek(t);
  const px0 = v.readPixels();
  const before = leftHalf(px0);
  v.orbitBackstage(1.1, -0.2);
  v.seek(item.loop * 0.1);
  v.readPixels();
  v.seek(t);
  const px1 = v.readPixels();
  const after = leftHalf(px1);
  const rightBefore = rightHalf(px0),
    rightAfter = rightHalf(px1);
  v.dispose();
  h.remove();
  const same = diff(a, b),
    moved = diff(a, other),
    shot = diff(before, after),
    back = diff(rightBefore, rightAfter);
  return {
    id,
    // GPU の丸めで 1 段階の差が数十画素出ることがある。最大差 2 以下・差のある値が 0.05% 以下なら同じ絵とみなす
    sameT: same.max <= 2 && same.ratio < 0.0005,
    timeMatters: moved.ratio > 0.001,
    backstageIndependent: shot.max <= 2 && shot.ratio < 0.002,
    backstageMoved: back.ratio > 0.01,
    detail: { same, moved, shot, back },
  };
}
function diff(a: Uint8Array, b: Uint8Array): { max: number; ratio: number } {
  let n = 0,
    max = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const d = Math.abs(a[i]! - b[i]!);
    if (d) {
      n++;
      if (d > max) max = d;
    }
  }
  return { max, ratio: n / Math.max(1, len) };
}
function leftHalf(px: { w: number; h: number; data: Uint8Array }): Uint8Array {
  const out: number[] = [];
  for (let y = 0; y < px.h; y++)
    for (let x = 0; x < px.w / 2 - 8; x++) {
      const i = (y * px.w + x) * 4;
      out.push(px.data[i]!, px.data[i + 1]!, px.data[i + 2]!);
    }
  return Uint8Array.from(out);
}
function rightHalf(px: { w: number; h: number; data: Uint8Array }): Uint8Array {
  const out: number[] = [];
  for (let y = 0; y < px.h; y++)
    for (let x = Math.ceil(px.w / 2 + 8); x < px.w; x++) {
      const i = (y * px.w + x) * 4;
      out.push(px.data[i]!, px.data[i + 1]!, px.data[i + 2]!);
    }
  return Uint8Array.from(out);
}

/** モーション項目の GLSL を最小の舞台で描く */
function harness(id: string) {
  const src = glslSources[`../../shaders/${id}.glsl`];
  if (!src) throw new Error(`shaders/${id}.glsl がない`);
  const item = ITEM_BY_ID.get(id)!;
  errors.length = 0;
  const shaderErrors: string[] = [];
  const spec = harnessSpec(src);
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 400;
  document.body.append(canvas);
  const r = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  r.debug.onShaderError = (gl, program, vs, fs) => {
    shaderErrors.push(
      [
        gl.getProgramInfoLog(program),
        gl.getShaderInfoLog(vs),
        gl.getShaderInfoLog(fs),
      ]
        .filter(Boolean)
        .join("\n") || "error",
    );
  };
  r.setClearColor("#101215", 1);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(35, 1.6, 0.1, 100);
  cam.position.set(0, 1.4, 6);
  cam.lookAt(0, 0.8, 0);
  const { vertex, fragment } = splitStages(src);
  const uniforms: Record<string, THREE.IUniform> = { uTime: { value: 0 } };
  for (const d of uniformDefaults(src)) {
    const v = d.value;
    uniforms[d.name] = {
      value:
        d.type === "vec3"
          ? new THREE.Vector3(v[0], v[1], v[2])
          : d.type === "vec2"
            ? new THREE.Vector2(v[0], v[1])
            : v[0],
    };
  }
  const mat = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms,
  });
  let geo: THREE.BufferGeometry;
  let mesh: THREE.Mesh;
  const count = Number(spec.instances ?? "0");
  if (spec.geometry === "plane") {
    // 帯(リボン): 横に segments 分割した 1×1 の板
    geo = new THREE.PlaneGeometry(1, 1, Number(spec.segments ?? "1"), 1);
  } else if (spec.geometry === "sphere") {
    geo = new THREE.SphereGeometry(Number(spec.radius ?? "0.1"), 24, 16);
  } else {
    // boxes: 被写体の箱と、奥へ続く柱の列
    const parts: THREE.BufferGeometry[] = [
      new THREE.BoxGeometry(0.6, 1.6, 0.6).translate(0, 0.8, 0),
    ];
    for (let k = 1; k <= 8; k++) {
      parts.push(
        new THREE.BoxGeometry(0.35, 3, 0.35).translate(-1.6, 1.5, -k * 1.8),
      );
      parts.push(
        new THREE.BoxGeometry(0.35, 3, 0.35).translate(1.6, 1.5, -k * 1.8),
      );
    }
    parts.push(new THREE.BoxGeometry(6, 0.05, 20).translate(0, -0.025, -8));
    geo = mergeGeometries(parts)!;
    for (const p of parts) p.dispose();
  }
  if (count > 0) {
    const im = new THREE.InstancedMesh(geo, mat, count);
    for (let i = 0; i < count; i++) im.setMatrixAt(i, new THREE.Matrix4());
    mesh = im;
  } else mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const frames: (Stats & { t: number })[] = [];
  const gl = r.getContext();
  // 0.25・0.5 は sin の対称な点(1 周期や半周期ぶんの動きが同じ絵になる)に当たるので、0.3 を使う
  for (const t of [0, item.loop * 0.3, item.loop * 0.5]) {
    uniforms.uTime!.value = t;
    r.render(scene, cam);
    const data = new Uint8Array(640 * 400 * 4);
    gl.readPixels(0, 0, 640, 400, gl.RGBA, gl.UNSIGNED_BYTE, data);
    frames.push({ t, ...stats({ w: 640, h: 400, data }) });
  }
  geo.dispose();
  mat.dispose();
  r.dispose();
  r.forceContextLoss();
  canvas.remove();
  return { id, spec, frames, shaderErrors, errors: [...errors] };
}

/** わざと壊したシェーダーで、検出が効くか */
function canary() {
  const shaderErrors: string[] = [];
  const broken: Demo = {
    id: "canary",
    still: 0,
    setup(S) {
      S.studio();
      const m = new THREE.ShaderMaterial({
        vertexShader:
          "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: "void main() { gl_FragColor = vec4(1.0) }", // セミコロンがない
      });
      S.scene.add(new THREE.Mesh(new THREE.BoxGeometry(), m));
      S.camera.position.set(0, 1, 4);
      return { update() {} };
    },
  };
  const h = host(400);
  const silence = console.error;
  console.error = () => {};
  const v = Viewer.create(h, broken, {
    mode: "full",
    loop: 1,
    compareLabels: { off: "a", on: "b" },
    title: "canary",
    reducedMotion: true,
    onShaderError: (m) => shaderErrors.push(m),
  });
  v.readPixels();
  v.dispose();
  h.remove();
  console.error = silence;
  return {
    detected: shaderErrors.length > 0,
    message: shaderErrors[0]?.slice(0, 200) ?? "",
  };
}

async function poster(id: string, w = 960, hgt = 600): Promise<string> {
  const item = ITEM_BY_ID.get(id)!;
  const demo = await loadDemo(id);
  const h = host(w);
  const v = Viewer.create(h, demo, {
    mode: "poster",
    loop: item.loop,
    compareLabels: item.compare,
    title: item.title,
    reducedMotion: true,
    posterSize: { w, h: hgt },
  });
  v.pause();
  v.setLab({ ...v.labBase, grain: 0.02 });
  v.seek(v.stillTime);
  const url = v.snapshot("image/webp", 0.86);
  v.dispose();
  h.remove();
  return url;
}

/** 視覚化の品質の目安(動き・比較の効き・画面の使われ方)。画素の差だけで測る粗い指標で、良し悪しの最終判断は目で見る */
async function audit(id: string) {
  const item = ITEM_BY_ID.get(id)!;
  const demo = await loadDemo(id);
  const h = host(640);
  const v = Viewer.create(h, demo, {
    mode: "full",
    loop: item.loop,
    compareLabels: item.compare,
    title: item.title,
    reducedMotion: true,
  });
  v.pause();
  v.setView("camera");
  v.setLab({ grain: 0 });
  const shots: Uint8Array[] = [];
  const st: Stats[] = [];
  for (let k = 0; k < 8; k++) {
    v.seek((item.loop * k) / 8);
    const px = v.readPixels();
    shots.push(px.data.slice());
    st.push(stats(px));
  }
  // 比較の on/off の差は、時刻によって出る項目(動きの癖など)があるので、8 点のうち最大を取る
  let effect = 0;
  for (let k = 0; k < 8; k++) {
    // 周期がループの約数の項目(歩行 8 周/ループなど)で、標本が毎回同じ位相に当たらないよう、無理数に近い刻みにする
    const t = item.loop * ((k * 0.381966 + 0.137) % 1);
    v.setCompare("on");
    v.seek(t);
    const on = v.readPixels().data.slice();
    v.setCompare("off");
    v.seek(t);
    const off = v.readPixels().data.slice();
    effect = Math.max(effect, diff(on, off).ratio);
  }
  v.dispose();
  h.remove();
  // 動き: 連続する 2 コマの差のある画素の割合の平均 / 全 8 コマのどこかで変わった画素の割合
  let motion = 0;
  for (let k = 0; k < 8; k++) motion += diff(shots[k]!, shots[(k + 1) % 8]!).ratio;
  motion /= 8;
  const n = shots[0]!.length;
  let changed = 0;
  for (let i = 0; i < n; i += 4) {
    let lo = 255,
      hi = 0;
    for (let k = 0; k < 8; k++) {
      const l = shots[k]![i]! + shots[k]![i + 1]! + shots[k]![i + 2]!;
      const m = l / 3;
      if (m < lo) lo = m;
      if (m > hi) hi = m;
    }
    if (hi - lo > 12) changed++;
  }
  return {
    id,
    kind: item.kind,
    motion,
    area: changed / (n / 4),
    effect,
    std: st.reduce((a, b) => a + b.std, 0) / st.length,
    black: st.reduce((a, b) => a + b.black, 0) / st.length,
  };
}

/** 比較の on/off を同じ時刻で撮った 2 枚(目で確かめる用) */
async function pair(id: string, at?: number) {
  const item = ITEM_BY_ID.get(id)!;
  const demo = await loadDemo(id);
  const h = host(640);
  const v = Viewer.create(h, demo, {
    mode: "full",
    loop: item.loop,
    compareLabels: item.compare,
    title: item.title,
    reducedMotion: true,
  });
  v.pause();
  v.setView("camera");
  v.setLab({ grain: 0 });
  const t = at ?? v.stillTime;
  v.setCompare("on");
  v.seek(t);
  const on = v.snapshot("image/jpeg", 0.8);
  v.setCompare("off");
  v.seek(t);
  const off = v.snapshot("image/jpeg", 0.8);
  v.dispose();
  h.remove();
  return { on, off };
}

Object.assign(window, {
  __verify: {
    audit,
    pair,
    ids: DEMO_IDS,
    items: ITEMS.map((i) => ({ id: i.id, kind: i.kind, loop: i.loop })),
    renderDemo,
    determinism,
    harness,
    canary,
    poster,
    viewerStats,
  },
});
document.title = "verify ready";
