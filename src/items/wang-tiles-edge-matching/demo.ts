/* 辺の色がつながるタイル模様（ワンタイル）。比較の off は「辺の色が合わず道が途切れる」、on は「辺の色が合って道が続く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "wang-tiles-edge-matching",
  still: 1.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 0.1, 0) });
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
    S.camera.position.set(0, 5.4, 4.4);
    S.target.set(0, 0.1, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "辺の色が合って道が続く" : "辺の色が合わず道が途切れる",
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
