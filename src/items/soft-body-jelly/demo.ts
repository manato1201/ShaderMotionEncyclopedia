/* ソフトボディ。半透明のゼリーの塊が皿へ落ち、着地で大きく潰れて
   側面が膨らみ、震えながら戻る。落下の残像3つが過程を示す。
   比較の off は「硬い球が形を変えずに跳ねる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { stateAt, localSquash } from "./three";
import { puddingGeometry } from "../../kit/dressing";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "soft-body-jelly",
  still: 2.0,   // 着地の瞬間。最大に潰れて側面が膨らむ
  setup(S) {
    S.studio({ keyAzimuth: -35, keyElevation: 48, focus: new THREE.Vector3(0, 0.9, 0) });

    // ゼリーの塊(球の頂点を変形させる。箱にはしない)
    const R = 0.78;
    const geo = S.track(puddingGeometry(R * 1.1, R * 2));
    const basePos = (geo.attributes.position!.array as Float32Array).slice();
    const jellyMat = S.track(new THREE.MeshPhysicalMaterial({
      color: "#ff7fa5", roughness: 0.18, transmission: 0.45, thickness: 1.1,
      clearcoat: 0.8, clearcoatRoughness: 0.25,
      transparent: true, opacity: 0.94,
    }));
    const jelly = new THREE.Mesh(geo, jellyMat);
    jelly.castShadow = true;
    S.scene.add(jelly);
    // 中の芯(濃いピンク。潰れに遅れて揺れる中身)
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(R * 0.55, 36, 26),
      S.track(new THREE.MeshPhysicalMaterial({
        color: "#e84a7f", roughness: 0.3, clearcoat: 0.5,
        transparent: true, opacity: 0.75,
      })),
    );
    S.scene.add(core);
    // 皿
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.1, 0.14, 56), S.mat.ceramic("bone"));
    plate.position.set(-0.3, 0.07, 0);
    plate.castShadow = true;
    plate.receiveShadow = true;
    S.scene.add(plate);
    const plateRim = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.035, 12, 64), S.mat.ceramic("#ffd9e2"));
    plateRim.rotation.x = Math.PI / 2;
    plateRim.position.set(-0.3, 0.15, 0);
    S.scene.add(plateRim);
    // 落下過程の残像3つ(着地で潰れる前の形が上へ連なる)
    const ghosts: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const g = new THREE.Mesh(
        puddingGeometry(R * 1.1, R * 2),
        S.track(new THREE.MeshBasicMaterial({
          color: "#ff8fb2", transparent: true, opacity: 0.24 - i * 0.07, depthWrite: false,
        })),
      );
      ghosts.push(g);
      S.scene.add(g);
    }
    // 硬い比較用の小球
    const hard = new THREE.Mesh(new THREE.SphereGeometry(0.34, 36, 26), S.mat.ceramic("stone"));
    hard.castShadow = true;
    hard.position.set(1.65, 0.34, 0.55);
    S.scene.add(hard);

    S.camera.fov = 38;
    S.camera.position.set(1.35, 1.7, 4.6);
    S.target.set(-0.05, 0.85, 0);
    const PLATE_Y = 0.16;
    return {
      update(t, on) {
        const st = stateAt(t, on);
        const pos = geo.attributes.position!;
        for (let i = 0; i < pos.count; i++) {
          const bx = basePos[i * 3]!, by = basePos[i * 3 + 1]!, bz = basePos[i * 3 + 2]!;
          const h = by / (2 * R) + 0.5;   // 0=底, 1=上
          const local = localSquash(st.squash, h);
          // 潰れた分は側面(中ほどの高さ)が大きく膨らむ
          const bulge = 1 + Math.max(0, st.squash) * 1.05 * Math.pow(Math.sin(Math.PI * Math.min(Math.max(h, 0), 1)), 1.4)
            + Math.min(0, st.squash) * 0.4;
          const sway = Math.sin(st.phase * Math.PI * 8 - h * 1.6) * Math.exp(-3 * st.phase) * 0.06 * h * (on ? 1 : 0);
          pos.setXYZ(i, bx * bulge + sway, (by + R) * (1 - local) - R, bz * bulge);
        }
        pos.needsUpdate = true;
        geo.computeVertexNormals();
        const squashY = 1 - Math.max(0, st.squash);
        jelly.position.set(-0.3, PLATE_Y + st.height + R, 0);   // 変形後も底は -R に残る
        core.position.set(
          -0.3 + Math.sin(st.phase * Math.PI * 8 - 1.2) * Math.exp(-3 * st.phase) * 0.09 * (on ? 1 : 0),
          PLATE_Y + st.height + R * squashY * 0.95,
          0,
        );
        core.scale.set(1 + Math.max(0, st.squash) * 0.7, squashY, 1 + Math.max(0, st.squash) * 0.7);
        ghosts.forEach((g, i) => {
          const gs = stateAt(t - (i + 1) * 0.17, on);
          const gy = 1 - Math.max(0, gs.squash);
          g.scale.set(1 + Math.max(0, gs.squash) * 0.8, gy, 1 + Math.max(0, gs.squash) * 0.8);
          g.position.set(-0.3, PLATE_Y + gs.height + R * gy, -0.1 * (i + 1));
          g.visible = on;
        });
        const hardBounce = Math.abs(Math.sin((((t % 2) + 2) % 2) / 2 * Math.PI));
        hard.position.y = 0.34 + hardBounce * 0.85;
      },
      hud(t, on) {
        const st = stateAt(t, on);
        return {
          tag: on ? "潰れて震えながら戻る" : "硬い球が跳ねる",
          lines: [
            `高さ ${fmt.num(st.height)}m · 潰れ ${fmt.pct(Math.max(0, st.squash))}`,
            on ? "側面の膨らみで体積感 · 減衰振動 exp(−3t)" : "潰れ 0% · 形は不変",
          ],
        };
      },
      select: [jelly],
    };
  },
};
export default demo;
