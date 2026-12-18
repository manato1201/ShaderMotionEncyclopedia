/* ストレート・アヘッド。丸い生き物が跳ねて行って戻り、薄い残像が前のコマを示す。
   on は1コマずつ描き進める動き、off は決めたポーズの間を埋める動き。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { STRAIGHT_AHEAD_FPS, STRAIGHT_AHEAD_LOOP, creatureState } from "./three";
import type { Demo } from "../../demos/types";

function makeCreature(S: Parameters<Demo["setup"]>[0], ghost: boolean): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = ghost
    ? new THREE.MeshBasicMaterial({ color: "#f2a65a", transparent: true, opacity: 0.22, depthWrite: false })
    : S.mat.ceramic("#f29a4a");
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 28), bodyMat);
  body.position.y = 0.34;
  body.castShadow = !ghost;
  g.add(body);
  const earMat = ghost ? bodyMat : S.mat.ceramic("#e07f35");
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.30, 16), earMat);
    ear.position.set(side * 0.20, 0.72, 0);
    ear.rotation.z = -side * 0.25;
    ear.name = side < 0 ? "earL" : "earR";
    g.add(ear);
  }
  if (!ghost) {
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), S.mat.matte("ink"));
      eye.position.set(side * 0.13, 0.42, 0.30);
      g.add(eye);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), S.mat.ceramic("#f28a7a"));
      cheek.position.set(side * 0.22, 0.28, 0.27);
      cheek.scale.z = 0.45;
      g.add(cheek);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), S.mat.ceramic("#e07f35"));
      foot.position.set(side * 0.16, 0.05, 0.10);
      foot.scale.set(1, 0.55, 1.35);
      g.add(foot);
    }
  }
  return g;
}

const demo: Demo = {
  id: "straight-ahead",
  still: 2.4,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 46, env: 0.25, focus: new THREE.Vector3(0, 0.8, 0) });
    // 丘と木と太陽
    const hillMat = S.mat.matte("#5a8a4a");
    for (const [x, z, sx, sy] of [[-2.8, -2.2, 3.4, 0.85], [2.6, -2.4, 3.8, 1.0], [0, -3.0, 4.5, 0.7]] as const) {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), hillMat);
      hill.scale.set(sx, sy, 1.1);
      hill.position.set(x, -0.15, z);
      S.scene.add(hill);
    }
    for (const [x, s] of [[-2.5, 1.0], [2.7, 1.25], [1.9, 0.8]] as const) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.09 * s, 0.7 * s, 12), S.mat.matte("#5a4632"));
      trunk.position.set(x, 0.35 * s, -1.15);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.48 * s, 28, 20), S.mat.matte("#3d6b35"));
      crown.position.set(x, 1.05 * s, -1.15);
      crown.castShadow = true;
      S.scene.add(trunk, crown);
    }
    const sun = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), S.mat.glow("#ffe9a8", 2.6));
    sun.position.set(2.9, 2.9, -3.2);
    S.scene.add(sun);
    // 生き物と残像
    const creature = makeCreature(S, false);
    // 描き足されるコマの列: 2コマ間隔で5体分の残像を並べる
    const ghosts: THREE.Group[] = [];
    for (let i = 0; i < 5; i++) {
      const ghost = makeCreature(S, true);
      ghost.traverse((c) => {
        const mesh = c as THREE.Mesh;
        if (mesh.isMesh) (mesh.material as THREE.MeshBasicMaterial).opacity = 0.34 - i * 0.055;
      });
      ghosts.push(ghost);
      S.scene.add(ghost);
    }
    S.scene.add(creature);

    S.camera.fov = 37;
    S.camera.position.set(0, 1.5, 4.6);
    S.target.set(0, 0.85, -0.4);
    let hopHeight = 0.55;
    let jitterAmt = 1;
    const place = (g: THREE.Group, t: number, on: boolean) => {
      const st = creatureState(t, on, hopHeight, jitterAmt);
      g.position.set(st.x, st.y, 0);
      g.scale.set(1.18 * (2 - st.squash), 1.18 * st.squash, 1.18);
      g.rotation.z = st.tilt;
      g.rotation.y = st.facing > 0 ? 0.25 : Math.PI - 0.25;
      for (const name of ["earL", "earR"]) {
        const ear = g.getObjectByName(name);
        if (ear) ear.rotation.x = st.earLag * 0.7;
      }
      return st;
    };
    return {
      update(t, on) {
        place(creature, t, on);
        ghosts.forEach((ghost, i) => {
          ghost.visible = on;
          if (on) place(ghost, t - (i + 1) * 2 / STRAIGHT_AHEAD_FPS, on);
        });
      },
      hud(t, on) {
        const st = creatureState(t, on, hopHeight, jitterAmt);
        return {
          tag: on ? "1コマずつ描き進める" : "決めたポーズの間を埋める",
          lines: [
            `t ${fmt.sec(t % STRAIGHT_AHEAD_LOOP)} / ${STRAIGHT_AHEAD_LOOP}s · コマ ${st.frame} (${STRAIGHT_AHEAD_FPS}コマ/秒)`,
            `x ${fmt.num(st.x)} · 跳ね ${fmt.num(st.y)}m · 潰れ ${fmt.num(st.squash)}`,
          ],
        };
      },
      select: [creature],
      uniforms: [
        { key: "hopHeight", label: "跳ねの高さ", min: 0.2, max: 1.0, step: 0.05, value: 0.55, digits: 2, apply: (v) => (hopHeight = v) },
        { key: "jitterAmt", label: "手描きの揺らぎ", min: 0, max: 2, step: 0.1, value: 1, digits: 1, apply: (v) => (jitterAmt = v) },
      ],
    };
  },
};
export default demo;
