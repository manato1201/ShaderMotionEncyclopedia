/* 灯台の回る光。縞模様の塔の灯室から光の束が伸び、8 秒で 1 回転する。
   周りの柱が順に照らされ、+X の目印は束が通過する一瞬だけ強く光る。
   比較の off は「固定の光」(-0.7rad で止まる)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { beamAngle, beamDirection, passIntensity } from "./three";
import type { Demo } from "../../demos/types";

const LAMP_Y = 3.72; // 灯室の中心の高さ(島の上面 0.1 + 塔 3.62)
const BEAM_LENGTH = 5.2;
const RING_R = 4.2; // 周りの柱と目印を置く半径

const demo: Demo = {
  id: "lighthouse-beam",
  still: 2.0, // 束が +Z(手前)を向き、目印は暗い瞬間
  setup(S) {
    S.studio({
      keyAzimuth: -45,
      keyElevation: 48,
      keyIntensity: 0.55,
      rim: 0.5,
      env: 0.12,
      fogNear: 12,
      fogFar: 34,
      shadowExtent: 8,
      focus: new THREE.Vector3(0, 1.6, 0),
    });

    // 島(暗い円盤)
    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(5.9, 6.1, 0.1, 72),
      S.mat.matte("graphite"),
    );
    island.position.y = 0.05;
    island.receiveShadow = true;
    S.scene.add(island);

    // 塔: 縞模様の円柱を積む(下から bone / coral を交互に、少しずつ細く)
    const tower = new THREE.Group();
    tower.position.y = 0.1;
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.95, 0.25, 48),
      S.mat.matte("graphite"),
    );
    base.position.y = 0.125;
    tower.add(base);
    const stripes = 5;
    const stripeH = 0.6;
    for (let i = 0; i < stripes; i++) {
      const rBottom = 0.52 - i * 0.04;
      const rTop = 0.52 - (i + 1) * 0.04;
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(rTop, rBottom, stripeH, 48),
        S.mat.ceramic(i % 2 === 0 ? "bone" : "coral"),
      );
      seg.position.y = 0.25 + stripeH * (i + 0.5);
      tower.add(seg);
    }
    const towerTop = 0.25 + stripes * stripeH; // 3.25
    // 灯室の足場と屋根、光る球
    const gallery = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.12, 48),
      S.mat.matte("graphite"),
    );
    gallery.position.y = towerTop + 0.06;
    const lampMat = S.mat.glow("amber", 3.2);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 28), lampMat);
    lamp.position.y = LAMP_Y - 0.1;
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.58, 40, 1, true),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#e4dfd6"),
        transparent: true,
        opacity: 0.22,
        roughness: 0.15,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    glass.position.y = LAMP_Y - 0.1;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(0.52, 0.45, 48),
      S.mat.matte("graphite"),
    );
    roof.position.y = LAMP_Y - 0.1 + 0.5;
    tower.add(gallery, lamp, glass, roof);
    tower.traverse((c) => {
      if ((c as THREE.Mesh).isMesh && c !== glass && c !== lamp) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    S.scene.add(tower);

    // 光の束: 円錐を横倒し、頂点を灯室に置く。半透明・加算合成
    const beamGroup = new THREE.Group();
    beamGroup.position.set(0, LAMP_Y, 0);
    const coneGeo = (radius: number) => {
      const g = new THREE.ConeGeometry(radius, BEAM_LENGTH, 48, 1, true);
      g.rotateZ(Math.PI / 2); // 頂点を -X 側へ
      g.translate(BEAM_LENGTH / 2, 0, 0); // 頂点を原点(灯室)へ
      return g;
    };
    const beamMat = (opacity: number) =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#ffb056"),
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      });
    beamGroup.add(
      new THREE.Mesh(coneGeo(0.85), beamMat(0.13)),
      new THREE.Mesh(coneGeo(0.45), beamMat(0.2)),
    );
    S.scene.add(beamGroup);

    // 束方向を照らす SpotLight(物の表面の明るさはこちらが作る)
    const spot = new THREE.SpotLight("#ffb056", 140, 0, 0.17, 0.6, 2);
    spot.position.set(0, LAMP_Y, 0);
    S.scene.add(spot, spot.target);

    // 周りの柱を円形に配置。+X の位置だけ目印の柱にする
    for (let k = 1; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const c = S.props.column(2.2, 0.18);
      c.position.set(Math.cos(a) * RING_R, 0.1, Math.sin(a) * RING_R);
      S.scene.add(c);
    }
    const marker = S.props.column(2.6, 0.2);
    marker.position.set(RING_R, 0.1, 0);
    const markerMat = S.mat.glow("amber", 0.25);
    const markerBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 32, 24),
      markerMat,
    );
    markerBall.position.set(RING_R, 2.95, 0);
    S.scene.add(marker, markerBall);

    S.camera.fov = 40;
    S.camera.position.set(7.5, 4.6, 8.5);
    S.camera.updateProjectionMatrix();
    S.target.set(0, 1.9, 0);

    const dir = new THREE.Vector3();
    return {
      update(t, on) {
        const angle = beamAngle(t, on);
        // ローカル +X を (cosθ, 0, sinθ) へ向けるには Y 軸まわりに -θ 回す
        beamGroup.rotation.y = -angle;
        beamDirection(angle, dir);
        spot.target.position.set(dir.x * 6, LAMP_Y, dir.z * 6);
        markerMat.emissiveIntensity = 0.25 + 3.2 * passIntensity(angle);
      },
      hud(t, on) {
        const angle = beamAngle(t, on);
        return {
          tag: on ? "光の束が回る" : "固定の光",
          lines: [
            `角度 ${fmt.deg(THREE.MathUtils.radToDeg(angle))} · 目印の明るさ ${fmt.pct(passIntensity(angle))}`,
            on ? "1 回転 8s" : "固定 -0.7rad",
          ],
        };
      },
      select: [tower],
      backstage: {
        position: new THREE.Vector3(-9, 7, -7),
        target: new THREE.Vector3(0, 1.8, 0),
      },
    };
  },
};
export default demo;
