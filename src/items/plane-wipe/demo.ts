/* 平面で切るワイプ。5 本の柱の列を、斜めの平面が左から横切り、手前の側から順に現れる。
   比較の off は「透明度で一様に出す」、on は「斜めの平面で切って現れる(切り口に光の帯)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { paletteColor } from "../../kit/materials";
import { smoothstep } from "../../kit/math";
import { createPlaneWipeMaterial, createWipePlane, planeNormal, wipeOffset } from "./three";
import type { Demo } from "../../demos/types";

/** 時間 t(秒)→ 進み具合。ない(0.5s)→ 現れる(2.5s)→ ある(1s)→ 戻る(1.6s)→ ない = 6 秒で 1 周 */
function wipeProgress(t: number): number {
  const x = ((t % 6) + 6) % 6;
  return x < 3.8 ? smoothstep(0.5, 3.0, x) : 1 - smoothstep(4.0, 5.6, x);
}

const demo: Demo = {
  id: "plane-wipe",
  still: 2.0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -40, keyElevation: 48, focus: new THREE.Vector3(0, 1.1, 0) });
    const plane = createWipePlane("#ffb056");
    const shaft = studio.bind(S.track(createPlaneWipeMaterial(plane, "#8d939b")));
    const stone = studio.bind(S.track(createPlaneWipeMaterial(plane, "#2a2d33")));
    const stoneHex = paletteColor("stone").getHexString();

    // 柱の列(素材は色で振り分ける。影は切り口を反映しないので、接地の影を進み具合で出す)
    const cols: THREE.Group[] = [];
    const shadows: THREE.Mesh[] = [];
    const xs = [-2, -1, 0, 1, 2];
    for (const x of xs) {
      const c = S.props.column(2.4, 0.2);
      c.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const hex = (m.material as THREE.MeshStandardMaterial).color?.getHexString();
        m.material = hex === stoneHex ? shaft : stone;
        m.castShadow = false;
      });
      c.position.x = x;
      S.scene.add(c);
      cols.push(c);
      const sh = studio.contactShadow(0.55, 0.5);
      sh.position.x = x;
      shadows.push(sh);
    }
    const box = new THREE.Box3(new THREE.Vector3(-2.3, 0, -0.3), new THREE.Vector3(2.3, 2.4, 0.3)); // 柱の列を囲む箱

    // 切る平面の目印(薄い板)。on のときだけ出す
    const guide = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      S.track(new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false })),
    );
    S.scene.add(guide);

    S.camera.fov = 34;
    S.camera.position.set(2.1, 2.1, 6.4);
    S.target.set(0, 1.1, 0);

    const p = { tilt: 30 };
    const pos = new THREE.Vector3();
    return {
      update(t, on) {
        const prog = wipeProgress(t);
        const n = planeNormal(p.tilt);
        const d = wipeOffset(box, n, prog, plane.uEdgeWidth.value);
        plane.uPlaneN.value.copy(n);
        plane.uOffset.value = d;
        plane.uFade.value = on ? 0 : 1;
        plane.uProgress.value = prog;
        guide.visible = on && prog > 0.001 && prog < 0.999;
        guide.position.copy(n).multiplyScalar(d).add(new THREE.Vector3(0, 1.2, 0).projectOnPlane(n));
        guide.lookAt(guide.position.clone().add(n));
        // 柱の足元が平面の手前に来たら、接地の影を出す
        xs.forEach((x, i) => {
          const vis = on ? smoothstep(0, 0.4, d - pos.set(x, 0, 0).dot(n)) : prog;
          (shadows[i]!.material as THREE.MeshBasicMaterial).opacity = 0.5 * vis;
        });
      },
      hud(t, on) {
        const prog = wipeProgress(t);
        return {
          tag: on ? "斜めの平面より手前だけを見せる" : "透明度で一様に出す",
          lines: [
            `progress ${fmt.num(prog)}`,
            on ? `d ${fmt.num(plane.uOffset.value)} · tilt ${fmt.deg(p.tilt)} · edge ${fmt.num(plane.uEdgeWidth.value)}` : `alpha = ${fmt.num(prog)}`,
          ],
        };
      },
      select: [cols[2]!],
      uniforms: [
        { key: "tilt", label: "平面の傾き", min: 0, max: 60, step: 1, value: 30, unit: "°", digits: 0, apply: (v) => (p.tilt = v) },
        { key: "uEdgeWidth", label: "帯の幅", min: 0.01, max: 0.4, step: 0.01, value: 0.12, digits: 2, apply: (v) => (plane.uEdgeWidth.value = v) },
        { key: "uEdgeGlow", label: "帯の明るさ", min: 0, max: 10, step: 0.1, value: 4, digits: 1, apply: (v) => (plane.uEdgeGlow.value = v) },
      ],
    };
  },
};
export default demo;
