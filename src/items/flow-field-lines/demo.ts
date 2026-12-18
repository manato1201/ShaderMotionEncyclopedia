/* 風の流れ（岩を回り込む風と草のなびき）。比較の off は「風が岩をすり抜けて直進」、on は「岩を回り込み後ろで渦を巻く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "flow-field-lines",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 0.8, 0) });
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
    S.camera.position.set(0, 2.6, 6.6);
    S.target.set(0, 0.8, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "岩を回り込み後ろで渦を巻く" : "風が岩をすり抜けて直進",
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
