/* リトポロジー。スカルプトした頭の表面を、流れのない三角形の網から
   顔の起伏に沿う四角形のループへ張り替えていく。
   比較の off は「流れのない三角形の網のまま」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, smoothstep } from "../../kit/math";
import { RETOPO_LOOP, quadFlow, triangleMesh, type Segment } from "./three";
import type { Demo } from "../../demos/types";

function lineObject(segs: Segment[], color: string, opacity: number): THREE.LineSegments {
  const pos = new Float32Array(segs.length * 6);
  segs.forEach((s, i) => {
    pos.set([...s.a, ...s.b], i * 6);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const lines = new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
  );
  lines.scale.setScalar(1.012);
  return lines;
}

const demo: Demo = {
  id: "retopology-quad-edge-flow",
  still: 4.6,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.5, 0), shadowExtent: 5 });
    const pedestal = S.props.pedestal(0.95, 0.42, "violet");
    S.scene.add(pedestal);
    const bust = new THREE.Group();
    bust.position.y = 1.55;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.78, 56, 40), S.mat.ceramic("#cbb9a4"));
    head.scale.set(0.86, 1.08, 0.94);
    head.castShadow = true;
    bust.add(head);
    // 鼻・耳(スカルプトの起伏)
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 20), S.mat.ceramic("#cbb9a4"));
    nose.rotation.x = Math.PI / 2 + 0.3;
    nose.position.set(0, -0.08, 0.72);
    bust.add(nose);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), S.mat.ceramic("#cbb9a4"));
      ear.scale.set(0.35, 1, 0.6);
      ear.position.set(side * 0.66, 0, 0);
      bust.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 12), S.mat.plastic("ink"));
      eye.position.set(side * 0.26, 0.18, 0.66);
      bust.add(eye);
    }
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.6, 28), S.mat.ceramic("#cbb9a4"));
    neck.position.y = -0.95;
    bust.add(neck);

    const tris = triangleMesh();
    const quads = quadFlow();
    const triLines = lineObject(tris, "#ff8a75", 0.75);
    const quadLines = lineObject(quads, "#3fd8c7", 0.95);
    bust.add(triLines, quadLines);
    S.scene.add(bust);

    S.camera.fov = 36;
    S.camera.position.set(0.8, 1.9, 4.8);
    S.target.set(0, 1.5, 0);

    let quadShown = 0;
    return {
      update(t, on) {
        const u = phase(t, RETOPO_LOOP);
        // 左から右へ張り替えの境目が進み、最後に戻る
        const sweep = on ? smoothstep(0.08, 0.72, u) * (1 - smoothstep(0.88, 0.99, u)) : 0;
        const boundary = -0.75 + sweep * 1.5;
        quadShown = quads.filter((s) => s.x < boundary).length;
        const triShown = tris.filter((s) => s.x >= boundary).length;
        quadLines.geometry.setDrawRange(0, quadShown * 2);
        // 三角形は x 順に並んでいるので、境目より右だけを描く
        triLines.geometry.setDrawRange((tris.length - triShown) * 2, triShown * 2);
        bust.rotation.y = Math.sin(u * Math.PI * 2) * 0.5;
      },
      hud(t, on) {
        return {
          tag: on ? "四角形の流れへ張り替える" : "流れのない三角形の網",
          lines: [
            `t ${fmt.sec(phase(t, RETOPO_LOOP) * RETOPO_LOOP)} / ${RETOPO_LOOP}s`,
            `quads ${quadShown}/${quads.length} edges`,
          ],
        };
      },
      select: [head],
    };
  },
};
export default demo;
