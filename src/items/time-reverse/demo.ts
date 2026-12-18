
/* タイムリバース。右の高い塔が崩れ、逆再生で破片が弧を描いて塔へ吸い寄せられる。
   完成形のゴースト塔(右)と崩れた山の位置(左)、各ブロックの残像で戻る方向を示す。
   off は崩れたまま止まって瞬時に戻る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { BLOCK_DELAYS, blockProgress, reverseState } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = {
  id: "time-reverse", still: 5.65,   // 逆行の途中。破片がゴースト塔へ飛び戻っている瞬間
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 0.9, 0) });
    type Block = { mesh: THREE.Mesh; ghostHome: THREE.Mesh; trails: THREE.Mesh[];
      home: THREE.Vector3; away: THREE.Vector3; rot: THREE.Euler; delay: number };
    const blocks: Block[] = [];
    const arcs: THREE.Line[] = [];
    const colors = ["amber", "teal", "coral", "violet"] as const;
    const hex = { amber: "#ffb056", teal: "#3fd8c7", coral: "#ff6f61", violet: "#9a8cff" } as const;
    // 右に6段×2個の高い塔、破片は左の地面へ散らばる
    for (let idx = 0; idx < 12; idx++) {
      const layer = Math.floor(idx / 2);
      const side = idx % 2 === 0 ? -1 : 1;
      const home = new THREE.Vector3(
        1.55 + side * 0.27, 0.2 + layer * 0.42, (layer % 2 ? 0.1 : -0.1));
      const away = new THREE.Vector3(
        -2.3 + (idx % 4) * 0.62 + Math.sin(idx * 2.7) * 0.18, 0.17,
        -0.75 + Math.floor(idx / 4) * 0.62 + Math.cos(idx * 1.9) * 0.15);
      const mesh = S.props.block(0.52, 0.4, 0.52, S.mat.ceramic(colors[idx % 4]!));
      mesh.position.copy(home); S.scene.add(mesh);
      // 完成形ゴースト(塔の行き先)。実体より明るく半透明に
      const ghostHome = new THREE.Mesh(mesh.geometry, S.track(new THREE.MeshStandardMaterial({
        color: new THREE.Color(hex[colors[idx % 4]!]),
        transparent: true, opacity: 0.42, depthWrite: false, roughness: 0.6,
        emissive: new THREE.Color(hex[colors[idx % 4]!]), emissiveIntensity: 0.25,
      })));
      ghostHome.position.copy(home);
      S.scene.add(ghostHome);
      // 残像2つ(少し前の位置)。逆行では塔から離れた側に並び、戻る方向が読める
      const trails = [0.16, 0.09].map((opacity) => {
        const m = new THREE.Mesh(mesh.geometry, S.track(new THREE.MeshBasicMaterial({
          color: new THREE.Color(hex[colors[idx % 4]!]),
          transparent: true, opacity, depthWrite: false,
        })));
        S.scene.add(m);
        return m;
      });
      // 戻る軌跡の弧
      const arcPts: THREE.Vector3[] = [];
      for (let k = 0; k <= 20; k++) {
        const u = k / 20;
        const pt = home.clone().lerp(away, u);
        pt.y += Math.sin(u * Math.PI) * 0.85;
        arcPts.push(pt);
      }
      const arc = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(arcPts),
        S.track(new THREE.LineBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.5 })),
      );
      S.scene.add(arc);
      arcs.push(arc);
      blocks.push({ mesh, ghostHome, trails, home, away,
        rot: new THREE.Euler(idx * 1.1, idx * 0.7, idx * 1.7), delay: BLOCK_DELAYS[idx]! });
    }
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.34, 36, 24), S.mat.ceramic("bone"));
    ball.castShadow = true; S.scene.add(ball);
    const mark = S.props.mark(0.5, "amber"); mark.position.x = -2.9; S.scene.add(mark);
    S.camera.fov = 38; S.camera.position.set(0.6, 2.0, 6.4); S.target.set(-0.1, 1.05, 0);
    const place = (b: Block, s: number, target: THREE.Object3D) => {
      const p = blockProgress(s, b.delay);
      target.position.lerpVectors(b.home, b.away, p);
      target.position.y += Math.sin(p * Math.PI) * 0.85;
      target.rotation.set(b.rot.x * p, b.rot.y * p, b.rot.z * p);
    };
    return {
      update(t, on) {
        const s = reverseState(t, on).s;
        for (const arc of arcs) arc.visible = on;
        for (const b of blocks) {
          b.ghostHome.visible = on;
          place(b, s, b.mesh);
          // 残像は場面時刻が少し進んだ位置(逆行中は実体の後ろ=崩れた側)
          b.trails.forEach((trail, i) => {
            trail.visible = on;
            place(b, Math.min(1, s + 0.07 * (i + 1)), trail);
          });
        }
        const bx = -2.9 + Math.min(1, s / 0.25) * 3.4 + Math.max(0, s - 0.25) * 1.4;
        ball.position.set(bx, 0.3 + Math.sin(Math.min(1, s) * Math.PI) * 0.12, 0.55);
        ball.rotation.z = -bx / 0.3;
      },
      hud(t, on) {
        const s = reverseState(t, on);
        return { tag: on ? "崩壊が逆再生で組み上がる" : "崩れたまま止まって瞬時に戻る",
          lines: [`場面時刻 s ${fmt.num(s.s)} · ${s.direction}`, `崩れたブロック ${s.fallen} / 12`] };
      },
      select: [ball],
    };
  },
};
export default demo;
