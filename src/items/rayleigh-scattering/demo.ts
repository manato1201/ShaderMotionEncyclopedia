/* 青空と夕日（レイリー散乱）。比較の off は「太陽が沈んでも空の色が変わらない」、on は「青空から夕焼けへ色が移る」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { createSubject, LOOP } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "rayleigh-scattering",
  still: 1.9,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 1.5, -1) });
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
    S.camera.position.set(0, 2.0, 7.2);
    S.target.set(0, 1.5, -1);
    return {
      update(t, on) {
        subject.update(t, on);
      },
      hud(t, on) {
        return {
          tag: on ? "青空から夕焼けへ色が移る" : "太陽が沈んでも空の色が変わらない",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            ...subject.readout(t, on),
          ],
        };
      },
      select: subject.select, // 空・海は背景なので輪郭線の対象にしない
      lab: { bloom: 0.1 }, // 並べる表示で舞台裏の明るさが撮影の窓の端へにじまないよう弱める
    };
  },
};
export default demo;
