/* ジャンプカット（同じ構図で時間を跳ばす）。比較の off は「姿勢が滑らかに移る」、on は「同じ構図で姿勢が跳ぶ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "jump-cut-discontinuity",
  still: 0.6,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.05, 0) });
    const subject = createSubject();
    S.scene.add(subject.group);
    // InstancedMesh の行列バッファとシェーダーのテクスチャはビューアが拾わないので登録する
    subject.group.traverse((o) => {
      const mesh = o as THREE.InstancedMesh;
      if (mesh.isInstancedMesh) S.track(mesh);
      const mat = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined;
      const tex = mat?.uniforms?.uTex?.value as THREE.Texture | undefined;
      if (tex) S.track(tex);
    });
    S.camera.fov = 38;
    S.camera.position.set(0, 1.6, 4.35);
    S.target.set(0.15, 1.1, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "同じ構図で姿勢が跳ぶ" : "姿勢が滑らかに移る",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            ...subject.readout(t, on),
          ],
        };
      },
      select: subject.group.children.filter((c) => !(c as THREE.InstancedMesh).isInstancedMesh),
    };
  },
};
export default demo;
