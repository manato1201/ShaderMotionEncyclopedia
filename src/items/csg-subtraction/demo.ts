/* 差集合で彫り込む。石の塊に円筒の道具が横穴を貫通させ、球の道具が窪みを彫る。
   比較の off は「道具が通り過ぎるだけで彫れない」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, phase, smoothstep } from "../../kit/math";
import { CSG_LOOP, GRID, buildVoxels } from "./three";
import type { Demo } from "../../demos/types";

const SIZE = 2.2;
const demo: Demo = {
  id: "csg-subtraction",
  still: 4.35,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.1, 0), shadowExtent: 5 });
    const pedestal = S.props.pedestal(1.7, 0.22, "amber");
    S.scene.add(pedestal);
    const baseY = 0.24;

    const voxels = buildVoxels(SIZE);
    const step = SIZE / GRID;
    const geo = new THREE.BoxGeometry(step * 0.97, step * 0.97, step * 0.97);
    const inst = new THREE.InstancedMesh(geo, S.mat.ceramic("stone"), voxels.length);
    S.track(inst); // InstancedMesh の行列バッファはビューアが拾わないので登録する
    inst.castShadow = true;
    inst.receiveShadow = true;
    S.scene.add(inst);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    voxels.forEach((_v, i) => {
      // 内壁になる面が分かるよう、彫られる境目のボクセルは少し明るくする
      const shade = 0.82 + ((i * 37) % 10) / 55;
      inst.setColorAt(i, color.setScalar(shade));
    });
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

    // 道具: 横穴を掘る円筒ドリルと、窪みを彫る球
    const drill = new THREE.Group();
    const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.5, 36), S.mat.metal("amber"));
    bit.rotation.z = Math.PI / 2;
    bit.castShadow = true;
    const chuck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 20), S.mat.metal("graphite"));
    chuck.rotation.z = Math.PI / 2;
    chuck.position.x = -0.95;
    drill.add(bit, chuck);
    drill.position.set(-2.6, baseY + 0.78, -0.05);
    S.scene.add(drill);
    const ballTool = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 40, 28),
      new THREE.MeshPhysicalMaterial({ color: "#ffb056", transparent: true, opacity: 0.34, roughness: 0.2, emissive: "#7a3c00", emissiveIntensity: 0.35 }),
    );
    ballTool.castShadow = true;
    S.scene.add(ballTool);

    S.camera.fov = 38;
    S.camera.position.set(2.6, 2.3, 5.2);
    S.target.set(0, 1.25, 0);

    let removed = 0;
    const totalRemoved = voxels.filter((v) => v.removedAt >= 0).length;
    return {
      update(t, on) {
        const u = phase(t, CSG_LOOP);
        // 彫る進行 0..1。最後に塊が元へ戻る
        const carve = on ? clamp(u / 0.82) : 0;
        const restore = smoothstep(0.86, 0.99, u);
        removed = 0;
        voxels.forEach((v, i) => {
          const gone = v.removedAt >= 0 && carve > v.removedAt && restore < 0.5;
          const shrink = v.removedAt >= 0 ? clamp((carve - v.removedAt) * 14) : 0;
          const s = gone || shrink > 0 ? Math.max(0.0001, 1 - shrink) * (restore > 0.5 ? 1 : 1) : 1;
          if (gone) removed++;
          dummy.position.set(v.pos[0], baseY + v.pos[1], v.pos[2]);
          dummy.scale.setScalar(on && v.removedAt >= 0 && restore < 0.5 ? Math.max(0.0001, 1 - shrink) : s);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        });
        inst.instanceMatrix.needsUpdate = true;
        // ドリルは左から右へ、球は手前から押し込む(off でも同じ動きで通り過ぎる)
        const drillK = clamp(u / 0.52);
        drill.position.x = -2.6 + drillK * 4.4;
        drill.rotation.x = t * 9;
        const ballK = smoothstep(0.52, 0.8, u) * (1 - smoothstep(0.84, 0.97, u));
        ballTool.position.set(0.42, baseY + 1.62, 2.3 - ballK * 1.75);
      },
      hud(t, on) {
        return {
          tag: on ? "横穴と窪みが彫り込まれる" : "道具が通り過ぎるだけ",
          lines: [
            `t ${fmt.sec(phase(t, CSG_LOOP) * CSG_LOOP)} / ${CSG_LOOP}s`,
            `removed ${removed}/${totalRemoved} voxels`,
          ],
        };
      },
      select: [inst],
    };
  },
};
export default demo;
