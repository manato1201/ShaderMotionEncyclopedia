/* 項目固有の模式図パネル。原理の構造(曲線・分布・層・矢印・周期など)を
   ラベル付きで描き、図だけで原理が読めるようにする補助描画。 */
import * as THREE from "three";

export type DiagramKind =
  | "curve" | "distribution" | "layers" | "arrows" | "cycle" | "grid"
  | "wave" | "bars" | "spectrum" | "geometry" | "path" | "timeline" | "split";

export type DiagramSpec = {
  title: string;
  kind: DiagramKind;
  off: string;
  on: string;
  note?: string;
  seed?: number;
};

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function makeDiagram(spec: DiagramSpec): THREE.Mesh {
  const W = 1024, H = 640;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d")!;
  const R = rng(spec.seed ?? 7);
  x.fillStyle = "#10141d"; x.fillRect(0, 0, W, H);
  x.strokeStyle = "#2dd4bf"; x.lineWidth = 6; x.strokeRect(8, 8, W - 16, H - 16);
  x.fillStyle = "#f8fafc"; x.font = "bold 52px sans-serif";
  x.fillText(spec.title.slice(0, 22), 44, 84);
  const L = 70, T = 140, BW = W - 140, BH = 330;
  x.strokeStyle = "#475569"; x.lineWidth = 3; x.strokeRect(L, T, BW, BH);
  const cols = ["#fbbf24", "#f472b6", "#2dd4bf", "#93c5fd", "#a78bfa"];
  const line = (pts: [number, number][], col: string, w = 7) => {
    x.strokeStyle = col; x.lineWidth = w; x.beginPath();
    pts.forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py));
    x.stroke();
  };
  const dot = (px: number, py: number, r: number, col: string) => {
    x.fillStyle = col; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
  };
  const arrow = (x1: number, y1: number, x2: number, y2: number, col: string) => {
    line([[x1, y1], [x2, y2]], col, 6);
    const a = Math.atan2(y2 - y1, x2 - x1);
    line([[x2, y2], [x2 - 26 * Math.cos(a - 0.45), y2 - 26 * Math.sin(a - 0.45)]], col, 6);
    line([[x2, y2], [x2 - 26 * Math.cos(a + 0.45), y2 - 26 * Math.sin(a + 0.45)]], col, 6);
  };
  const mid = L + BW / 2;
  switch (spec.kind) {
    case "curve": case "wave": {
      for (let k = 0; k < 3; k++) {
        const pts: [number, number][] = [];
        for (let i = 0; i <= 60; i++) {
          const u = i / 60;
          const v = spec.kind === "wave"
            ? 0.5 + 0.38 * Math.sin(u * Math.PI * (2 + k * 2) + k)
            : Math.pow(u, [0.4, 1, 2.6][k]!) * 0.92;
          pts.push([L + u * BW, T + BH - v * BH]);
        }
        line(pts, cols[k]!);
      }
      break;
    }
    case "distribution": {
      for (let i = 0; i < 260; i++) {
        const a = R() * Math.PI * 2, r = Math.pow(R(), 0.55);
        dot(mid + Math.cos(a) * r * BW * 0.46, T + BH / 2 + Math.sin(a) * r * BH * 0.44,
          5, cols[i % 3]!);
      }
      x.strokeStyle = cols[0]!; x.lineWidth = 5;
      x.beginPath(); x.ellipse(mid, T + BH / 2, BW * 0.46, BH * 0.44, 0, 0, 7); x.stroke();
      break;
    }
    case "layers": case "spectrum": {
      for (let i = 0; i < 7; i++) {
        const y = T + (i * BH) / 7;
        x.fillStyle = spec.kind === "spectrum"
          ? `hsl(${260 - i * 42},85%,${62 - i * 3}%)` : cols[i % cols.length]!;
        x.globalAlpha = 0.35 + i * 0.1;
        x.fillRect(L + i * 26, y + 4, BW - i * 52, BH / 7 - 8);
        x.globalAlpha = 1;
      }
      arrow(L + 60, T + BH - 20, L + 60, T + 30, "#f8fafc");
      break;
    }
    case "arrows": case "geometry": {
      dot(mid, T + BH * 0.78, 26, "#f8fafc");
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.12 + i * 0.126);
        arrow(mid, T + BH * 0.78, mid + Math.cos(a) * BW * 0.42,
          T + BH * 0.78 - Math.sin(a) * BH * 0.66, cols[i % cols.length]!);
      }
      x.strokeStyle = "#94a3b8"; x.lineWidth = 4;
      x.beginPath(); x.arc(mid, T + BH * 0.78, BW * 0.3, Math.PI, 0); x.stroke();
      break;
    }
    case "cycle": {
      x.strokeStyle = cols[2]!; x.lineWidth = 8;
      x.beginPath(); x.ellipse(mid, T + BH / 2, BW * 0.34, BH * 0.4, 0, 0, 7); x.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        dot(mid + Math.cos(a) * BW * 0.34, T + BH / 2 + Math.sin(a) * BH * 0.4, 17, cols[i % 4]!);
      }
      arrow(mid + BW * 0.34, T + BH / 2 - 10, mid + BW * 0.3, T + BH / 2 - 74, cols[0]!);
      break;
    }
    case "grid": {
      const n = 9;
      for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) {
        const v = 0.5 + 0.5 * Math.sin(i * 0.9 + j * 1.3 + (spec.seed ?? 0));
        x.fillStyle = `hsl(${190 + v * 130},85%,${28 + v * 42}%)`;
        x.fillRect(L + (i * BW) / n + 3, T + (j * BH) / 6 + 3, BW / n - 6, BH / 6 - 6);
      }
      break;
    }
    case "bars": case "timeline": {
      const n = 12;
      for (let i = 0; i < n; i++) {
        const v = spec.kind === "bars"
          ? Math.exp(-Math.pow(i - n * 0.62, 2) / 7)
          : 0.25 + 0.7 * Math.abs(Math.sin(i * 0.85));
        x.fillStyle = cols[i % cols.length]!;
        x.fillRect(L + (i * BW) / n + 8, T + BH - v * BH, BW / n - 16, v * BH);
      }
      arrow(L + 20, T + BH - 14, L + BW - 20, T + BH - 14, "#f8fafc");
      break;
    }
    case "path": {
      const pts: [number, number][] = [];
      for (let i = 0; i <= 50; i++) {
        const u = i / 50;
        pts.push([L + u * BW, T + BH * (0.82 - 0.62 * Math.sin(u * Math.PI) - 0.1 * Math.sin(u * 9))]);
      }
      line(pts, cols[2]!, 9);
      pts.filter((_, i) => i % 6 === 0).forEach(([px, py], i) => dot(px, py, 13, cols[i % 4]!));
      arrow(L + BW * 0.86, T + BH * 0.3, L + BW * 0.97, T + BH * 0.52, cols[0]!);
      break;
    }
    case "split": {
      x.fillStyle = "#334155"; x.fillRect(L, T, BW / 2, BH);
      const g = x.createLinearGradient(mid, T, L + BW, T + BH);
      g.addColorStop(0, cols[0]!); g.addColorStop(0.55, cols[1]!); g.addColorStop(1, "#312e81");
      x.fillStyle = g; x.fillRect(mid, T, BW / 2, BH);
      for (let i = 0; i < 6; i++) {
        x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = 4;
        x.beginPath(); x.arc(mid + BW / 4, T + BH / 2, 30 + i * 34, 0, 7); x.stroke();
      }
      line([[mid, T], [mid, T + BH]], "#f8fafc", 6);
      break;
    }
  }
  x.font = "bold 40px sans-serif";
  x.fillStyle = "#94a3b8"; x.fillText("off: " + spec.off.slice(0, 20), 44, H - 92);
  x.fillStyle = "#2dd4bf"; x.fillText("on: " + spec.on.slice(0, 20), 44, H - 36);
  if (spec.note) {
    x.fillStyle = "#fbbf24"; x.font = "36px sans-serif";
    x.fillText(spec.note.slice(0, 30), W / 2, H - 36);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 1.69),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }),
  );
  mesh.name = "diagram";
  return mesh;
}

/** 舞台の左奥に模式図パネルを置く。カメラが寄っているデモでは位置を渡して調整する。 */
export function addDiagram(
  scene: THREE.Scene,
  spec: DiagramSpec,
  pos: [number, number, number] = [-2.35, 2.0, -1.1],
  rotY = 0.38,
): THREE.Mesh {
  const m = makeDiagram(spec);
  m.position.set(...pos);
  m.rotation.y = rotY;
  scene.add(m);
  return m;
}
