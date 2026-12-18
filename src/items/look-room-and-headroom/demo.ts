/* 視線の先と頭上に余白を残す。窓辺で右を向く人物の構図。
   on では人物を左へ寄せて視線の先に窓と空間を開け、
   off では右端に寄せて視線がすぐ壁に当たる窮屈な構図になる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase } from "../../kit/math";
import { HEADROOM, LOOKROOM_LOOP, LOOK_ROOM } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "look-room-and-headroom",
  still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: 55, keyElevation: 38, keyIntensity: 2.0, env: 0.25, fogNear: 9, fogFar: 24, focus: new THREE.Vector3(0, 1.5, 0) });

    // 部屋の壁と窓(右側)。視線の先に開ける景色
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.2), S.mat.matte("#cfc4b2"));
    wall.position.set(0, 2.2, -2.2);
    wall.receiveShadow = true;
    S.scene.add(wall);
    const windowFrame = S.props.block(2.5, 3.1, 0.14, S.mat.ceramic("bone"));
    windowFrame.position.set(2.35, 0.55, -2.12);
    const skyPane = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 2.84), S.mat.matte("#a8c8dc"));
    skyPane.position.set(2.35, 2.1, -2.04);
    S.scene.add(windowFrame, skyPane);
    for (const dx of [-0.56, 0.56]) {
      const mullion = S.props.block(0.07, 2.84, 0.05, S.mat.ceramic("bone"));
      mullion.position.set(2.35 + dx, 0.68, -2.0);
      S.scene.add(mullion);
    }
    // 窓の外の丘と木
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), S.mat.matte("#5d8266"));
    hill.scale.set(1.05, 0.34, 0.12);
    hill.position.set(2.35, 0.72, -2.03);
    S.scene.add(hill);
    // 左の壁の絵
    const picture = S.props.block(1.15, 1.45, 0.07, S.mat.plastic("graphite"));
    picture.position.set(-2.9, 1.55, -2.14);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.25), S.mat.matte("#7fa3b8"));
    art.position.set(-2.9, 2.28, -2.09);
    S.scene.add(picture, art);
    // 観葉植物
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.42, 20), S.mat.ceramic("coral"));
    pot.position.set(3.75, 0.21, -1.5);
    pot.castShadow = true;
    S.scene.add(pot);
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.95, 8), S.mat.matte("#2e5d43"));
      const a = (i / 6) * Math.PI * 2;
      leaf.position.set(3.75 + Math.cos(a) * 0.14, 0.85, -1.5 + Math.sin(a) * 0.14);
      leaf.rotation.set(Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45);
      leaf.castShadow = true;
      S.scene.add(leaf);
    }

    // 人物: 右を向いた横顔が読めるよう体を横向きに置く
    const figure = S.props.figure("coral");
    figure.scale.setScalar(1.18);
    figure.rotation.y = Math.PI / 2 + 0.25;
    S.scene.add(figure);

    S.camera.fov = 38;
    S.camera.position.set(0, 1.85, 6.0);
    S.target.set(0, 1.7, 0);

    return {
      update(t, on) {
        const u = phase(t, LOOKROOM_LOOP);
        // 構図: on は左寄せ+頭上余白、off は右寄せで頭が画面上端に張り付く
        figure.position.x = on ? -1.55 : 1.95;
        S.camera.position.y = on ? 1.85 : 1.45;
        S.target.y = on ? 1.62 : 1.28;
        // 呼吸と視線のわずかな動き
        figure.position.y = Math.sin(u * Math.PI * 4) * 0.012;
        figure.rotation.y = Math.PI / 2 + 0.25 + Math.sin(u * Math.PI * 2) * 0.09;
      },
      hud(t, on) {
        return {
          tag: on ? "視線の先に窓と空間が開ける" : "向いた側の余白が狭い",
          lines: [
            `t ${fmt.sec(phase(t, LOOKROOM_LOOP) * LOOKROOM_LOOP)} / ${LOOKROOM_LOOP}s`,
            `look room ${fmt.pct(on ? LOOK_ROOM.on : LOOK_ROOM.off)} · headroom ${fmt.pct(on ? HEADROOM.on : HEADROOM.off)}`,
          ],
        };
      },
      select: [figure],
    };
  },
};
export default demo;
