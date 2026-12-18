
/* レールカメラ。俯瞰で弧状レール全体と、その上を進むドリー台車の撮影カメラ、
   被写体の人物を同時に見せる(視点自体は固定し、軌道と移動方向が静止画でも読める)。
   台車の残像が軌道上の過去・未来の位置を示す。off は台車が始点で固定。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { RAIL, railState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "rail-camera",
  still: 2.0,   // 台車がレール中央、残像が弧の両側に並ぶ瞬間
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -38, keyElevation: 46, env: 0.3, focus: new THREE.Vector3(0, 1.2, 0) });
    const pedestal = S.props.pedestal(0.9, 0.4, "amber");
    S.scene.add(pedestal);
    const figure = S.props.figure("#c7503f");
    figure.position.y = 0.41;
    figure.scale.setScalar(1.18);
    S.scene.add(figure);
    // 柱並木は側方と後方だけに置く(正面の柱が被写体を隠さないように)
    for (const deg of [110, 145, 180, 215, 250]) {   // 柱は後方だけ(レールと台車を隠さない)
      const a = deg * Math.PI / 180;
      const column = S.props.column(3.6, 0.2);
      column.position.set(Math.sin(a) * 4.6, 0, Math.cos(a) * 4.6 - 0.6);
      S.scene.add(column);
    }
    // レール軌道(カメラの円弧に沿う2本のレールと枕木)
    const railPoint = (u: number, radial: number) => {
      const radius = 5.2 + (3.4 - 5.2) * u + radial;
      const a = (-35 + 70 * u) * Math.PI / 180;
      return new THREE.Vector3(Math.sin(a) * radius, 0.09, Math.cos(a) * radius);
    };
    for (const radial of [-0.22, 0.22]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 24; i++) pts.push(railPoint(i / 24, radial));
      const rail = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.05, 10),
        S.mat.metal("stone"),
      );
      rail.castShadow = true;
      S.scene.add(rail);
    }
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const tie = S.props.block(0.85, 0.06, 0.28, S.mat.matte("#4a3826"));
      const p = railPoint(u, 0);
      tie.position.set(p.x, 0.025, p.z);
      tie.rotation.y = (-35 + 70 * u) * Math.PI / 180;
      S.scene.add(tie);
    }
    // ドリー台車と撮影カメラの小道具(軌道上の少し先を進み、被写体を向く)
    const dolly = new THREE.Group();
    const cart = S.props.block(0.85, 0.12, 0.65, S.mat.matte("graphite"));
    cart.position.y = 0.16;
    dolly.add(cart);
    for (const [wx, wz] of [[-0.3, -0.22], [0.3, -0.22], [-0.3, 0.22], [0.3, 0.22]] as const) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 18), S.mat.rubber());
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.09, wz);
      dolly.add(wheel);
    }
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.75, 12), S.mat.metal("graphite"));
    post.position.y = 0.6;
    dolly.add(post);
    const camBody = S.props.block(0.34, 0.26, 0.5, S.mat.matte("ink"));
    camBody.position.y = 1.05;
    dolly.add(camBody);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.28, 20), S.mat.metal("stone"));
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 1.18, 0.38);
    dolly.add(lens);
    const rec = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 10),
      S.track(new THREE.MeshBasicMaterial({ color: "#ff5040" })),
    );
    rec.position.set(0.14, 1.24, 0.28);
    dolly.add(rec);
    dolly.scale.setScalar(1.3);
    S.scene.add(dolly);
    // 台車の残像(軌道上の過去3位置と未来1位置)。移動方向が静止画でも読める
    const ghostMat = S.track(new THREE.MeshStandardMaterial({
      color: "#ffb056", transparent: true, opacity: 0.35, roughness: 0.7, depthWrite: false,
    }));
    const dollyGhosts = [-1.8, -1.2, -0.6, 0.9].map((dt) => {
      const g = dolly.clone(true);
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) { o.material = ghostMat; o.castShadow = false; }
      });
      S.scene.add(g);
      return { g, dt };
    });
    // 撮影カメラの視野コーン(レンズから被写体へ)。追う方向を示す
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.95, 1, 24, 1, true),
      S.track(new THREE.MeshBasicMaterial({
        color: "#ffb056", transparent: true, opacity: 0.13,
        depthWrite: false, side: THREE.DoubleSide,
      })),
    );
    S.scene.add(cone);
    for (const [x, z] of [[-2.6, -2.2], [2.6, -2.2], [0, -3.2]] as const) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.0, 10), S.mat.matte("#4a3423"));
      trunk.position.y = 0.5;
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 18), S.mat.matte("#2e6f4e"));
      crown.position.y = 1.7;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.set(x, 0, z);
      S.scene.add(tree);
    }
    // 視点は俯瞰で固定し、レール・台車・被写体を同時に見せる
    S.camera.fov = 42;
    S.camera.position.set(4.6, 4.4, 7.4);
    S.target.set(0, 0.75, 0.9);
    const lensPos = new THREE.Vector3();
    const subjectPos = new THREE.Vector3(0, 1.35, 0);
    return {
      update(t, on) {
        const s = railState(t, on);
        dolly.position.set(s.x, 0, s.z);
        dolly.lookAt(0, 0, 0);
        for (const { g, dt } of dollyGhosts) {
          const gs = railState(t + dt, on);
          g.position.set(gs.x, 0, gs.z);
          g.lookAt(0, 0, 0);
          g.visible = on;
        }
        // 視野コーンをレンズ先端から被写体へ張る
        lensPos.set(s.x, 1.53, s.z).lerp(subjectPos, 0.06);
        const dir = subjectPos.clone().sub(lensPos);
        cone.position.copy(lensPos).addScaledVector(dir, 0.5);
        cone.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0), dir.clone().normalize().negate(),
        );
        cone.scale.set(1, dir.length(), 1);
      },
      hud(t, on) {
        const s = railState(t, on);
        const tt = ((t % RAIL.loop) + RAIL.loop) % RAIL.loop;
        return {
          tag: on ? "レールに沿って回り込む" : "固定カメラ",
          lines: [
            `t ${fmt.sec(tt)} / ${RAIL.loop}s`,
            `軌道 u ${fmt.num(s.u)} · 半径 ${fmt.num(s.radius, 1)} · 角度 ${fmt.deg(s.angleDeg)}`,
          ],
        };
      },
      select: [figure],
    };
  },
};
export default demo;
