/* 回り込む光(ラップ照明)。白い布をかけた台座と、その上の球を横からの光で照らす。
   比較の off は「ふつうの拡散(N·L = 0 で光が切れる)」、on は「影の側へ回り込む光」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, smoothstep } from "../../kit/math";
import { createWrapMaterial } from "./three";
import type { Demo } from "../../demos/types";

/** 箱の天面(半幅 hw・半奥行き hd・高さ top)にかけた布。平らな正方形(半辺 half)の点を、縁で曲げて垂らす */
function drapedCloth(
  hw: number,
  hd: number,
  top: number,
  half: number,
  n: number,
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(half * 2, half * 2, n, n);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const r = 0.05; // 縁で曲がる半径
  const arc = (Math.PI / 2) * r;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    const qx = clamp(x, -hw, hw),
      qz = clamp(z, -hd, hd);
    const dx = x - qx,
      dz = z - qz;
    const s = Math.hypot(dx, dz); // 天面の縁から布に沿って測った距離
    if (s < 1e-6) {
      pos.setXYZ(i, x, top, z);
      continue;
    }
    const ux = dx / s,
      uz = dz / s;
    let out: number, y: number;
    if (s < arc) {
      const a = s / r; // 縁の丸みに沿って曲がる
      out = r * Math.sin(a);
      y = top - r + r * Math.cos(a);
    } else {
      // 垂れ下がる部分。下へ行くほど少し広がり、周りの角度で波打つひだを付ける
      const hang = s - arc;
      const fold =
        0.045 *
        smoothstep(0, 0.3, hang) *
        (0.5 + 0.5 * Math.sin(Math.atan2(z, x) * 14));
      out = r + fold + 0.08 * hang;
      y = top - r - hang;
    }
    pos.setXYZ(i, qx + ux * out, Math.max(y, 0.01), qz + uz * out);
  }
  geo.computeVertexNormals();
  return geo;
}

const demo: Demo = {
  id: "wrap-lighting",
  still: 2.5,
  setup(S) {
    const studio = S.studio({
      keyAzimuth: 96,
      keyElevation: 22,
      keyIntensity: 2.8,
      rim: 0.3,
      env: 0.06,
      focus: new THREE.Vector3(0, 0.8, 0),
    });
    const mat = studio.bind(
      S.track(createWrapMaterial({ base: "#ece8e1", scatter: "#ffb056" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    // 回転台: 布をかけた台座(中に暗い箱)と、その上の球
    const table = new THREE.Group();
    const top = 0.78;
    const core = S.props.block(0.8, top - 0.02, 0.8, S.mat.matte("ink"));
    const cloth = new THREE.Mesh(drapedCloth(0.42, 0.42, top, 0.95, 140), mat);
    cloth.castShadow = true;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 96, 64), mat);
    ball.position.y = top + 0.3;
    ball.castShadow = true;
    table.add(core, cloth, ball);
    S.scene.add(table, S.props.mark(1.05, "amber"));

    S.camera.fov = 30;
    S.camera.position.set(0.2, 1.65, 4.1);
    S.target.set(0, 0.68, 0);

    return {
      update(t, on) {
        table.rotation.y = (t / 10) * TAU; // 10 秒で 1 回転
        u.uWrapOn!.value = on ? 1 : 0;
      },
      hud(t, on) {
        const w = u.uWrap!.value;
        return {
          tag: on
            ? "(N·L + w) / (1 + w) で影の側へ回り込む"
            : "ふつうの拡散 max(N·L, 0)",
          lines: [
            on
              ? `wrap ${fmt.num(w)} · 光の届く境目 N·L = ${fmt.num(-w)}`
              : "光の届く境目 N·L = 0",
            on
              ? `scatter ${fmt.num(u.uScatter!.value)} · turntable ${fmt.deg(((t / 10) * 360) % 360)}`
              : `turntable ${fmt.deg(((t / 10) * 360) % 360)}`,
          ],
        };
      },
      select: [ball],
      uniforms: [
        {
          key: "uWrap",
          label: "回り込みの量 w",
          min: 0,
          max: 1,
          step: 0.01,
          value: 0.5,
          digits: 2,
          apply: (v) => (u.uWrap!.value = v),
        },
        {
          key: "uScatter",
          label: "透けた色味",
          min: 0,
          max: 1,
          step: 0.01,
          value: 0.6,
          digits: 2,
          apply: (v) => (u.uScatter!.value = v),
        },
      ],
    };
  },
};
export default demo;
