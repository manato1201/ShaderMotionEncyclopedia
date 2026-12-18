/* シャッター角と動きのぼけ。疾走する車が、露光の長さだけ後方へ伸びて写る。
   比較の off は「瞬間露光で像が止まる」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase } from "../../kit/math";
import { FPS, SHUTTER_DEG, SHUTTER_LOOP, exposureSec } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "shutter-angle-motion-blur",
  still: 1.4,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -40, keyElevation: 45, keyIntensity: 2.1, env: 0.25, fogNear: 10, fogFar: 30, focus: new THREE.Vector3(0, 0.9, 0) });
    // サーキットの路面と縁石、背景の観客席
    const road = S.props.block(14, 0.1, 3.4, S.mat.matte("#2c2f34"));
    road.position.set(0, -0.1, 0);
    road.receiveShadow = true;
    S.scene.add(road);
    for (let i = 0; i < 14; i++) {
      const kerb = S.props.block(0.95, 0.09, 0.42, S.mat.ceramic(i % 2 ? "#e4dfd6" : "#c93b2a"));
      kerb.position.set(-6.5 + i, 0, 1.85);
      S.scene.add(kerb);
      const dash = S.props.block(0.8, 0.02, 0.16, S.mat.matte("bone"));
      dash.position.set(-6.5 + i, 0.005, -0.2);
      dash.name = "dash";
      S.scene.add(dash);
    }
    const stand = S.props.block(12, 2.2, 0.8, S.mat.matte("#4c5560"));
    stand.position.set(0, 0.4, -3.4);
    const roof = S.props.block(12.4, 0.18, 1.6, S.mat.plastic("teal"));
    roof.position.set(0, 2.85, -3.2);
    S.scene.add(stand, roof);
    // 流れる背景の柱(速さの手がかり)
    const poles: THREE.Mesh[] = [];
    for (let i = 0; i < 7; i++) {
      const pole = S.props.block(0.12, 3.0, 0.12, S.mat.metal("graphite"));
      pole.position.set(-7.5 + i * 2.5, 0, -2.2);
      poles.push(pole);
      S.scene.add(pole);
    }

    // レーシングカー
    const buildCar = (opacity: number): THREE.Group => {
      const car = new THREE.Group();
      const mat = new THREE.MeshPhysicalMaterial({
        color: "#c93b2a", roughness: 0.3, clearcoat: 0.6,
        transparent: opacity < 1, opacity, depthWrite: opacity >= 1,
      });
      const dark = new THREE.MeshStandardMaterial({
        color: "#1c1f24", roughness: 0.8, transparent: opacity < 1, opacity, depthWrite: opacity >= 1,
      });
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.34, 0.95), mat);
      body.position.y = 0.42;
      body.castShadow = opacity >= 1;
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.6), mat);
      nose.position.set(1.55, 0.32, 0);
      const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), dark);
      cockpit.scale.set(1.5, 0.75, 0.95);
      cockpit.position.set(-0.15, 0.68, 0);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 1.25), dark);
      wing.position.set(-1.35, 0.92, 0);
      const wingPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.5, 0.09), dark);
      wingPost.position.set(-1.3, 0.66, 0);
      car.add(body, nose, cockpit, wing, wingPost);
      const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.24, 26);
      wheelGeo.rotateX(Math.PI / 2);
      for (const [x, z] of [[0.95, 0.52], [0.95, -0.52], [-0.95, 0.55], [-0.95, -0.55]] as const) {
        const wheel = new THREE.Mesh(wheelGeo, dark);
        wheel.position.set(x, 0.3, z);
        wheel.castShadow = opacity >= 1;
        car.add(wheel);
      }
      return car;
    };
    const car = buildCar(1);
    car.position.set(0.4, 0, 0.25);
    S.scene.add(car);
    // 露光中の残像(後方へ並ぶ薄い車体)
    const ghosts: THREE.Group[] = [];
    for (let i = 0; i < 7; i++) {
      const g = buildCar(0.42 - i * 0.05);
      g.position.copy(car.position);
      ghosts.push(g);
      S.scene.add(g);
    }

    S.camera.fov = 40;
    S.camera.position.set(0.2, 1.7, 6.6);
    S.target.set(0, 0.75, 0);

    const speed = 17; // m/s 相当の背景の流れ
    let blurLen = 0;
    return {
      update(t, on) {
        const u = phase(t, SHUTTER_LOOP);
        // 背景が流れて車の速さを示す(車自体は画面中央で追い撮り)
        const flow = (u * SHUTTER_LOOP * speed) % 2.5;
        poles.forEach((pole, i) => {
          pole.position.x = -7.5 + i * 2.5 - flow;
        });
        car.position.y = Math.sin(t * 31) * 0.008;
        blurLen = on ? speed * exposureSec(SHUTTER_DEG) : 0;
        ghosts.forEach((g, i) => {
          g.visible = on;
          g.position.x = car.position.x - blurLen * ((i + 1) / ghosts.length);
          g.position.y = car.position.y;
        });
      },
      hud(t, on) {
        return {
          tag: on ? "露光の長さだけ像が伸びる" : "瞬間露光で像が止まる",
          lines: [
            `t ${fmt.sec(phase(t, SHUTTER_LOOP) * SHUTTER_LOOP)} / ${SHUTTER_LOOP}s`,
            on
              ? `${FPS}fps · shutter ${SHUTTER_DEG}° · 1/${Math.round(1 / exposureSec(SHUTTER_DEG))}s · blur ${fmt.num(blurLen, 2)}m`
              : `${FPS}fps · shutter ~0° · blur 0m`,
          ],
        };
      },
      select: [car],
    };
  },
};
export default demo;
