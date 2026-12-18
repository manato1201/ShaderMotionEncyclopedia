/* カスケードシャドウ（近い影は細かく、遠い影は粗く）。比較の off は「一枚の影地図で手前の影がギザギザ」、on は「距離帯ごとに分けて手前が細かい」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "cascaded-shadow-maps",
  still: 1.0,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 0.7, -3.4) });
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
    S.camera.fov = 42;
    S.scene.background = new THREE.Color("#d9c9a3");
    S.camera.position.set(2.7, 2.0, 6.9);
    S.target.set(0, 0.55, -3.2);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "距離帯ごとに分けて手前が細かい" : "一枚の影地図で手前の影がギザギザ",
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
