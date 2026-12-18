/* 地形の適応テッセレーション（近い所・急な所だけ細かく）。比較の off は「一様に粗い分割で稜線が崩れる」、on は「近い所・急斜面だけ細かい分割」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "adaptive-screen-space-tessellation",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 0.55, 0) });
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
    S.camera.position.set(4.6, 3.4, 5.4);
    S.target.set(0, 0.55, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "近い所・急斜面だけ細かい分割" : "一様に粗い分割で稜線が崩れる",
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
