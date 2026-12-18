/* 被写界深度（絞りで前後のぼけを変える）。比較の off は「全体が鮮明で主役が埋もれる」、on は「焦点の列だけ鮮明で前後がぼける」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "depth-of-field-aperture",
  still: 1.0,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 0.55, -0.9) });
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
    S.camera.fov = 40;
    S.camera.position.set(0, 2.1, 6.4);
    S.target.set(0, 0.55, -0.9);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "焦点の列だけ鮮明で前後がぼける" : "全体が鮮明で主役が埋もれる",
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
