/* カメラ経路のスプライン。森の門をくぐるドローンが、通過点をすべて通る
   滑らかな曲線(on)と、点を直線で結ぶ折れ線(off)で飛ぶ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 6;
// 通過点(門の中心)。閉じた経路として巡る
const POINTS = [
  new THREE.Vector3(-2.6, 1.1, 0.9),
  new THREE.Vector3(-1.2, 2.2, -0.9),
  new THREE.Vector3(0.6, 1.4, -1.5),
  new THREE.Vector3(2.5, 2.4, -0.4),
  new THREE.Vector3(2.2, 1.0, 1.3),
  new THREE.Vector3(0.2, 2.0, 1.7),
  new THREE.Vector3(-1.8, 1.5, 1.6),
];

const demo: Demo = {
  id: "catmull-rom-spline",
  still: 1.8,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -40,
      keyElevation: 45,
      shadowExtent: 7,
      focus: new THREE.Vector3(0, 1.4, 0),
    });

    // 地面と木々(経路の奥行きの目安)
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(8, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#33473a", roughness: 1 })),
    );
    ground.position.y = 0.01;
    ground.receiveShadow = true;
    S.scene.add(ground);
    const trunkMat = S.track(new THREE.MeshStandardMaterial({ color: "#4c3826", roughness: 1 }));
    const leafMat = S.track(new THREE.MeshStandardMaterial({ color: "#2f5d3a", roughness: 1 }));
    for (const [x, z, s] of [
      [-3.4, -1.8, 1.2], [-1.6, -2.6, 1.5], [1.2, -2.8, 1.1], [3.4, -2.0, 1.4],
      [-3.8, 0.6, 1.0], [3.9, 0.9, 1.1], [0.4, -3.4, 1.7],
    ] as const) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.4, 10), trunkMat);
      trunk.position.y = 0.7;
      trunk.castShadow = true;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.0, 14), leafMat);
      crown.position.y = 2.2;
      crown.castShadow = true;
      tree.add(trunk, crown);
      tree.position.set(x, 0, z);
      tree.scale.setScalar(s);
      S.scene.add(tree);
    }

    // 通過点の門(輪)。ドローンはこの中心を必ず通る
    const gateMat = S.mat.glow("amber", 1.8);
    for (const p of POINTS) {
      const gate = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 12, 48), gateMat);
      gate.position.copy(p);
      gate.castShadow = true;
      S.scene.add(gate);
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, p.y - 0.4, 8),
        S.mat.matte("graphite"),
      );
      post.position.set(p.x, (p.y - 0.4) / 2, p.z);
      S.scene.add(post);
    }

    // 経路の線: on は曲線、off は折れ線(実物の飛行経路として描く)
    const curve = new THREE.CatmullRomCurve3(POINTS, true, "centripetal");
    const curveLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(240)),
      S.mat.line("teal", 0.85),
    );
    const polyLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([...POINTS, POINTS[0]!]),
      S.mat.line("coral", 0.9),
    );
    S.scene.add(curveLine, polyLine);

    // ドローン(本体・腕・回るローター)
    const drone = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), S.mat.ceramic("coral"));
    body.scale.set(1.25, 0.7, 1);
    body.castShadow = true;
    drone.add(body);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), S.mat.glow("teal", 2.5));
    eye.position.set(0.16, 0, 0);
    drone.add(eye);
    const rotors: THREE.Mesh[] = [];
    for (const [x, z] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]] as const) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.05), S.mat.matte("graphite"));
      arm.position.set(x * 0.6, 0.08, z * 0.6);
      arm.rotation.y = Math.atan2(z, x);
      drone.add(arm);
      const rotor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.05), S.mat.plastic("stone"));
      rotor.position.set(x, 0.13, z);
      rotors.push(rotor);
      drone.add(rotor);
    }
    S.scene.add(drone);

    S.camera.fov = 40;
    S.camera.position.set(0.4, 3.2, 7.4);
    S.target.set(0, 1.5, 0);

    // 折れ線側の位置(弧長で等速)
    const segLens = POINTS.map((p, i) => p.distanceTo(POINTS[(i + 1) % POINTS.length]!));
    const polyLen = segLens.reduce((a, b) => a + b, 0);
    const polyPoint = (u: number, out: THREE.Vector3) => {
      let d = (((u % 1) + 1) % 1) * polyLen;
      for (let i = 0; i < POINTS.length; i++) {
        if (d <= segLens[i]!) {
          return out.copy(POINTS[i]!).lerp(POINTS[(i + 1) % POINTS.length]!, d / segLens[i]!);
        }
        d -= segLens[i]!;
      }
      return out.copy(POINTS[0]!);
    };

    const pos = new THREE.Vector3();
    const ahead = new THREE.Vector3();
    const state = (t: number, on: boolean) => {
      const u = ((t / LOOP) % 1 + 1) % 1;
      if (on) curve.getPointAt(u, pos);
      else polyPoint(u, pos);
      const u2 = (u + 0.012) % 1;
      if (on) curve.getPointAt(u2, ahead);
      else polyPoint(u2, ahead);
      const speed = pos.distanceTo(ahead) / (0.012 * LOOP);
      return { u, speed };
    };

    return {
      update(t, on) {
        state(t, on);
        drone.position.copy(pos);
        drone.lookAt(ahead.x, pos.y, ahead.z);
        drone.rotateY(-Math.PI / 2);
        drone.rotation.z = clamp((ahead.y - pos.y) * 1.4, -0.5, 0.5);
        rotors.forEach((r, i) => (r.rotation.y = t * 40 + i * 1.7));
        curveLine.visible = on;
        polyLine.visible = !on;
      },
      hud(t, on) {
        const { u, speed } = state(t, on);
        return {
          tag: on ? "全ての門を通る滑らかな曲線" : "門を直線で結ぶ折れ線(角で向きが跳ぶ)",
          lines: [
            `通過点 ${POINTS.length} · 進行 ${fmt.pct(u)} · 速度 ${fmt.num(speed)} m/s`,
            `経路長 ${fmt.num(on ? curve.getLength() : polyLen)} m · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [drone],
    };
  },
};
export default demo;
