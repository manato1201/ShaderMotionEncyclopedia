/* 地平線は目の高さに置く。海辺の遊歩道でカメラの高さが上下し、
   人物・街灯・建物の頭が地平線の上下どちらへ出るかで高さが読める。
   比較の on は「目の高さの線を引く」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase } from "../../kit/math";
import { EYE_HEIGHT, HORIZON_LOOP, cameraHeight } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "horizon-line-placement",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -40, keyElevation: 45, keyIntensity: 2.2, env: 0.25, fogNear: 10, fogFar: 34, focus: new THREE.Vector3(0, 1.2, -2) });

    // 海と空。地平線は遠景の境目
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.MeshBasicMaterial({ color: "#3d84a8" }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -0.02, -11);
    S.scene.add(sea);
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 12), new THREE.MeshBasicMaterial({ color: "#bcd6e4" }));
    sky.position.set(0, 4.5, -18.5);
    S.scene.add(sky);
    // 遊歩道
    const walk = S.props.block(11, 0.14, 4.6, S.mat.matte("stone"));
    walk.position.set(0, -0.14, 0.2);
    walk.receiveShadow = true;
    S.scene.add(walk);
    // 柵の柱(高さ 1.1m)が奥へ並ぶ
    for (let i = 0; i < 9; i++) {
      const post = S.props.block(0.09, 1.1, 0.09, S.mat.metal("graphite"));
      post.position.set(-4 + i, 0, -1.9);
      S.scene.add(post);
    }
    const rail = S.props.block(8.2, 0.07, 0.07, S.mat.metal("graphite"));
    rail.position.set(0, 1.06, -1.9);
    S.scene.add(rail);

    // 人物 3 人(近・中・遠)。目の高さは全員 1.6m
    const figures: THREE.Group[] = [];
    for (const [x, z, c] of [[-2.3, 0.6, "coral"], [0.4, -0.7, "teal"], [2.6, -1.5, "amber"]] as const) {
      const f = S.props.figure(c);
      f.scale.setScalar(EYE_HEIGHT / 1.6);
      f.position.set(x, 0, z);
      f.rotation.y = Math.PI + 0.3;
      figures.push(f);
      S.scene.add(f);
    }
    // 街灯(3.2m)と小屋(2.4m)
    for (const x of [-3.4, 3.6]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 3.2, 12), S.mat.metal("graphite"));
      pole.position.set(x, 1.6, -1.4);
      pole.castShadow = true;
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), S.mat.glow("amber", 1.6));
      lamp.position.set(x, 3.28, -1.4);
      S.scene.add(pole, lamp);
    }
    const hut = S.props.block(1.7, 2.4, 1.4, S.mat.ceramic("bone"));
    hut.position.set(-4.6, 0, -0.6);
    S.scene.add(hut);

    // 目の高さの線(地平線と重なる高さに引く細い帯)
    const lineMat = new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.85, depthWrite: false });
    const eyeLine = new THREE.Mesh(new THREE.PlaneGeometry(13, 0.035), lineMat);
    eyeLine.position.set(0, EYE_HEIGHT, -2.6);
    S.scene.add(eyeLine);

    S.camera.fov = 42;
    S.camera.position.set(0.4, EYE_HEIGHT, 6.2);
    S.target.set(0, EYE_HEIGHT, -2);

    let camH = EYE_HEIGHT;
    return {
      update(t, on) {
        const u = phase(t, HORIZON_LOOP);
        camH = cameraHeight(u);
        S.camera.position.y = camH;
        // 視線は水平のまま。地平線は常に画面の中心(目の高さ)に来る
        S.target.set(0, camH, -2);
        eyeLine.position.y = camH;
        eyeLine.visible = on;
      },
      hud(t, on) {
        return {
          tag: on ? "目の高さに線を引く" : "目線の線なし",
          lines: [
            `t ${fmt.sec(phase(t, HORIZON_LOOP) * HORIZON_LOOP)} / ${HORIZON_LOOP}s`,
            `camera ${fmt.num(camH, 2)}m · eye ${fmt.num(EYE_HEIGHT, 1)}m`,
          ],
        };
      },
      select: figures,
    };
  },
};
export default demo;
