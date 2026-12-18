/* 鋭い稜線の陰影（硬いエッジ）。比較の off は「全体が滑らかで柔らかく見える」、on は「稜線で陰影が切り替わり硬く見える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "split-vertex-hard-edges",
  still: 1.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.25, 0) });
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
    S.camera.position.set(2.8, 2.2, 4.8);
    S.target.set(0, 1.25, 0);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "稜線で陰影が切り替わり硬く見える" : "全体が滑らかで柔らかく見える",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            ...subject.readout(t, on),
          ],
        };
      },
      select: subject.group.children.filter((c) => !(c as THREE.InstancedMesh).isInstancedMesh),
      dispose: () => subject.dispose(),
    };
  },
};
export default demo;
