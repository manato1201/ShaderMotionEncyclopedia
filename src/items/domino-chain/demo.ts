/* ドミノの連鎖。弧に並べた 14 枚の角丸の板が、前の 1 枚に押されて順に倒れ、最後は前の板にもたれて止まる。
   off は全部が同時に倒れ始める(重なり合って止まる)。6.6〜7.6s で起き上がって元に戻る(8s)。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { fmt } from "../../kit/hud";
import { smoothstep } from "../../kit/math";
import { chainDelay, createDominoArc, dominoAngles, restAngle, type Dominoes } from "./three";
import type { Demo } from "../../demos/types";

const D: Dominoes = { count: 14, height: 0.8, thickness: 0.1, width: 0.4, spacing: 0.42, fall: 0.55, start: 0.6 };
const RADIUS = 2.2;
const SPAN = ((D.count - 1) * D.spacing) / RADIUS;
const anglesAt = (t: number, on: boolean) => {
  const back = 1 - smoothstep(6.6, 7.6, t);
  return dominoAngles(D, t, on).map((a) => a * back);
};

const demo: Demo = {
  id: "domino-chain",
  still: 2.2,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 55, shadowExtent: 5, focus: new THREE.Vector3(0, 0, -1.5) });
    const geo = new RoundedBoxGeometry(D.width, D.height, D.thickness, 3, 0.02);
    const bone = S.mat.ceramic("bone"), lead = S.mat.ceramic("coral");
    const row = createDominoArc(D, RADIUS, -Math.PI / 2 - SPAN / 2, (k) => (k === 0 ? lead : bone), geo);
    S.scene.add(row.group);
    const base = new THREE.Mesh(new THREE.RingGeometry(RADIUS - 0.5, RADIUS + 0.5, 96, 1, -Math.PI / 2 - SPAN / 2 - 0.2, SPAN + 0.4).rotateX(Math.PI / 2), S.mat.matte("graphite"));
    (base.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; // 弧の角度を合わせるため +90° 回したので裏が上を向く
    base.position.y = 0.002;
    base.receiveShadow = true;
    S.scene.add(base);

    S.camera.fov = 36;
    S.camera.position.set(0.8, 3.1, 4.2);
    S.target.set(0, 0.35, -1.4);

    return {
      update(t, on) {
        row.update(anglesAt(t, on));
      },
      hud(t, on) {
        const a = anglesAt(t, on);
        const fallen = a.filter((x) => x > 0.01).length;
        return {
          tag: on ? "前の 1 枚に押されて順に倒れる" : "全部が同時に倒れ始める",
          lines: [
            `動いた枚数 ${fallen} / ${D.count} · 先頭 ${fmt.deg((a[0]! * 180) / Math.PI, 1)} · 最後 ${fmt.deg((a[D.count - 1]! * 180) / Math.PI, 1)}`,
            on ? `遅れ ${fmt.sec(chainDelay(D))} / 枚 · 当たる角 ${fmt.deg((restAngle(D, 0) * 180) / Math.PI, 1)}` : "遅れ 0s",
          ],
        };
      },
      select: [row.group],
      backstage: { position: new THREE.Vector3(-4.5, 4.5, 3.5), target: new THREE.Vector3(0, 0.3, -1.6) },
    };
  },
};
export default demo;
