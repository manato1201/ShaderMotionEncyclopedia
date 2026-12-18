/* アディティブアニメーション。歩行に手振りと体の傾きを重み付きで足す。比較の off は「歩行だけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { LOOP, walkPhase, weightAt } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "additive-animation",
  still: 2.125,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 50, focus: new THREE.Vector3(0, 0.9, 0) });
    S.scene.add(S.props.mark(0.55, "teal"));
    // 関節人形を作る。主役(青=歩行の土台、珊瑚色の右腕=足す差分)と、
    // 差分なしの歩行だけのゴースト(左奥)を並べ、合成の前後を実景で見せる
    const makeFigure = (cloth: THREE.Material, skin: THREE.Material, armMat: THREE.Material) => {
      const root = new THREE.Group();
      const hips = new THREE.Group();
      hips.position.y = 0.92;
      root.add(hips);
      const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), cloth);
      pelvis.scale.set(1.15, 0.72, 0.85);
      pelvis.castShadow = true;
      hips.add(pelvis);
      const torso = new THREE.Group();
      torso.position.y = 0.08;
      hips.add(torso);
      const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.32, 8, 24), cloth);
      chest.position.y = 0.26;
      chest.scale.set(1.12, 1, 0.78);
      chest.castShadow = true;
      torso.add(chest);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 18), skin);
      head.position.y = 0.62;
      head.scale.set(0.92, 1.12, 1);
      head.castShadow = true;
      torso.add(head);
      const makeArm = (side: number, mat: THREE.Material): THREE.Group => {
        const shoulder = new THREE.Group();
        shoulder.position.set(side * 0.24, 0.44, 0);
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.46, 8, 16), mat);
        arm.position.y = -0.3;
        arm.castShadow = true;
        shoulder.add(arm);
        torso.add(shoulder);
        return shoulder;
      };
      const makeLeg = (side: number): THREE.Group => {
        const hip = new THREE.Group();
        hip.position.set(side * 0.11, -0.04, 0);
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.62, 8, 16), cloth);
        leg.position.y = -0.42;
        leg.castShadow = true;
        hip.add(leg);
        hips.add(hip);
        return hip;
      };
      return { root, hips, torso, head, armL: makeArm(-1, skin), armR: makeArm(1, armMat),
        legL: makeLeg(-1), legR: makeLeg(1) };
    };
    type Figure = ReturnType<typeof makeFigure>;
    const pose = (f: Figure, t: number, w: number) => {
      const ph = walkPhase(t);
      const swing = Math.sin(ph * TAU * 2);
      f.legL.rotation.x = 0.55 * swing;
      f.legR.rotation.x = -0.55 * swing;
      f.armL.rotation.x = -0.42 * swing;
      f.armR.rotation.x = 0.42 * swing * (1 - w);
      f.hips.position.y = 0.92 + Math.abs(Math.cos(ph * TAU * 2)) * 0.045;
      f.hips.rotation.y = 0.08 * swing;
      // 差分を足す: 右腕を上げて振る・体を傾ける・頭をかしげる
      f.armR.rotation.z = -2.25 * w + Math.sin(t * TAU * 2) * 0.38 * w;
      f.torso.rotation.z = 0.16 * w;
      f.head.rotation.z = -0.22 * w;
    };
    const ghostMat = S.track(new THREE.MeshBasicMaterial({
      color: "#7fb6d9", transparent: true, opacity: 0.34, depthWrite: false,
    }));
    const base = makeFigure(ghostMat, ghostMat, ghostMat);
    base.root.position.set(-0.95, 0, -0.45);
    base.root.traverse((o) => { o.castShadow = false; });
    S.scene.add(base.root);
    const fig = makeFigure(S.mat.ceramic("#3f7fbf"), S.mat.ceramic("bone"), S.mat.ceramic("coral"));
    fig.root.position.set(0.38, 0, 0.1);
    fig.root.scale.setScalar(1.12);
    S.scene.add(fig.root);
    // 手振りの残像: 差分の重みに比例して珊瑚色の腕の扇が開く
    const fanMat = S.track(new THREE.MeshBasicMaterial({
      color: "#ff6f61", transparent: true, opacity: 0, depthWrite: false,
    }));
    const fan: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const pivot = new THREE.Group();
      pivot.position.set(0.24, 0.44, 0);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.46, 8, 16), fanMat);
      arm.position.y = -0.3;
      pivot.add(arm);
      fig.torso.add(pivot);
      fan.push(pivot);
    }
    S.camera.fov = 34;
    S.camera.position.set(2.3, 1.65, 3.9);
    S.target.set(-0.1, 1.0, 0);
    return {
      update(t, on) {
        const w = weightAt(t, on);
        pose(fig, t, w);
        pose(base, t, 0); // ゴーストは常に歩行だけ(土台)
        base.root.visible = on;
        fan.forEach((pivot, i) => {
          pivot.rotation.z = -2.25 * w + Math.sin(t * TAU * 2 - (i + 1) * 0.55) * 0.38 * w;
        });
        fanMat.opacity = 0.3 * w;
      },
      hud(t, on) {
        const w = weightAt(t, on);
        return {
          tag: on ? "歩行に手振りと体の傾きを足す" : "歩行だけ",
          lines: [
            `加算の重み ${fmt.pct(w)} · 歩行位相 ${fmt.num(walkPhase(t))}`,
            `loop ${LOOP}s · 歩行 2 cycles/loop`,
          ],
        };
      },
      select: [fig.root],
    };
  },
};
export default demo;
