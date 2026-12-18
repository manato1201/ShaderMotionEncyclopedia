/* 汀の泡。砂浜に波が寄せては返し、泡の帯が崩れながら広がる。
   比較の off は「水と砂の硬い境目」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { mod, rng } from "../../kit/math";
import {
  LOOP, createSandMaterial, createShorelineFoamMaterial, fbm2, rockGeometry,
  skyDome, terrainGeometry,
} from "./three";
import type { Demo } from "../../demos/types";

/** 砂浜の高さ: 汀(z=0)から陸側(-z)へ上がり、海側は沈む */
function sandHeight(x: number, z: number): number {
  const slope = -z * 0.17;
  const dunes = fbm2(x * 0.5 + 3, z * 0.5, 3) * 0.35 * Math.max(0, Math.min(1, (-z - 1.2) / 2.2));
  return slope + dunes - 0.02;
}

const demo: Demo = {
  id: "shoreline-foam",
  still: 1.4,
  setup(S) {
    const studio = S.studio({ floor: "none", keyAzimuth: -46, keyElevation: 48, env: 0.35, fogNear: 13, fogFar: 34, focus: new THREE.Vector3(0, 0.2, 0.4) });
    S.scene.add(S.track(skyDome("#5ea8d8", "#e8f2ec")));
    S.scene.fog = new THREE.Fog("#d8ecf0", 13, 34);
    // 砂浜
    const sandMat = studio.bind(S.track(createSandMaterial()));
    const su = sandMat.uniforms as Record<string, THREE.IUniform<number>>;
    const sand = new THREE.Mesh(S.track(terrainGeometry(13, 9.5, 170, 124, sandHeight)), sandMat);
    sand.position.z = -0.6;
    sand.receiveShadow = true;
    S.scene.add(sand);
    // 水面(主役)
    const mat = studio.bind(S.track(createShorelineFoamMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const waterGeo = new THREE.PlaneGeometry(13, 6.4, 130, 64);
    waterGeo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(waterGeo, mat);
    water.position.set(0, 0.02, 2.15);
    water.renderOrder = 2;
    S.scene.add(water);
    const rand = rng(17170);
    // 岩(汀の両端)
    for (let i = 0; i < 7; i++) {
      const rock = new THREE.Mesh(S.track(rockGeometry(100 + i, 2)), S.track(new THREE.MeshStandardMaterial({ color: "#6e6a63", roughness: 0.95, flatShading: true })));
      const side = i < 4 ? -1 : 1;
      const x = side * (3.6 + rand() * 1.8), z = -0.6 + rand() * 2.4;
      const s = 0.3 + rand() * 0.55;
      rock.scale.set(s, s * 0.75, s);
      rock.position.set(x, Math.max(sandHeight(x, z + 0.6), -0.1) + s * 0.3, z);
      rock.rotation.y = rand() * 6.28;
      rock.castShadow = rock.receiveShadow = true;
      S.scene.add(rock);
    }
    // パラソルとタオルとバケツ
    const umbrella = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.7, 8), S.mat.matte("#e8e2d6"));
    pole.position.y = 0.85;
    const canopyTex = (() => {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 64;
      const g = c.getContext("2d")!;
      for (let i = 0; i < 12; i++) {
        g.fillStyle = i % 2 ? "#e85a4a" : "#f6f0e4";
        g.fillRect(i * 22, 0, 22, 64);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      return S.track(tex);
    })();
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(1.05, 0.42, 24, 1, true),
      S.track(new THREE.MeshStandardMaterial({ map: canopyTex, roughness: 0.85, side: THREE.DoubleSide })),
    );
    canopy.position.y = 1.78;
    canopy.castShadow = true;
    umbrella.add(pole, canopy);
    umbrella.position.set(-2.5, sandHeight(-2.5, -1.7), -2.3);
    umbrella.rotation.z = 0.16;
    S.scene.add(umbrella);
    studio.contactShadow(1.15, 0.45).position.set(-2.35, sandHeight(-2.35, -1.6) + 0.02, -2.2);
    const towel = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.03, 1.6), S.mat.plastic("#3f8a9a"));
    towel.position.set(-1.55, sandHeight(-1.55, -1.5) + 0.03, -2.1);
    towel.rotation.y = 0.35;
    towel.receiveShadow = true;
    S.scene.add(towel);
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.26, 16, 1, true), S.track(new THREE.MeshStandardMaterial({ color: "#e8a13a", roughness: 0.6, side: THREE.DoubleSide })));
    bucket.position.set(-0.85, sandHeight(-0.85, -1.1) + 0.13, -1.7);
    bucket.castShadow = true;
    S.scene.add(bucket);
    // ヒトデと貝
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 0.17 : 0.075;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y); else starShape.lineTo(x, y);
    }
    starShape.closePath();
    const star = new THREE.Mesh(
      new THREE.ExtrudeGeometry(starShape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }),
      S.mat.plastic("#e8845a"),
    );
    star.rotation.x = -Math.PI / 2;
    star.position.set(1.35, sandHeight(1.35, -0.7) + 0.03, -1.3);
    star.castShadow = true;
    S.scene.add(star);
    for (let i = 0; i < 9; i++) {
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), S.mat.ceramic(i % 2 ? "#f2e4d4" : "#e8c8b8"));
      shell.scale.set(1, 0.45, 0.8);
      const x = -2.8 + rand() * 5.6, z = -1.9 + rand() * 1.5;
      shell.position.set(x, sandHeight(x, z + 0.6) + 0.025, z);
      shell.rotation.y = rand() * 6.28;
      S.scene.add(shell);
    }
    // ヤシ
    const palm = new THREE.Group();
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.16, 1.1, 0.05),
      new THREE.Vector3(0.45, 2.1, 0.1), new THREE.Vector3(0.85, 2.85, 0.12),
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 16, 0.09, 8), S.mat.matte("#7a5c3e"));
    trunk.castShadow = true;
    palm.add(trunk);
    const frondMat = S.track(new THREE.MeshStandardMaterial({ color: "#2e6e34", roughness: 0.9, side: THREE.DoubleSide }));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const frondGeo = new THREE.PlaneGeometry(0.34, 1.7, 1, 6);
      const fp = frondGeo.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < fp.count; k++) {
        const y = fp.getY(k) + 0.85;
        fp.setZ(k, -Math.pow(y / 1.7, 2) * 0.85);
        fp.setX(k, fp.getX(k) * (1 - y / 1.7 * 0.75));
      }
      frondGeo.computeVertexNormals();
      const frond = new THREE.Mesh(frondGeo, frondMat);
      frond.position.set(0.85, 2.9, 0.12);
      frond.rotation.set(1.15, a, 0, "YXZ");
      frond.castShadow = true;
      palm.add(frond);
    }
    palm.position.set(3.35, sandHeight(3.35, -2.6), -3.2);
    S.scene.add(palm);
    studio.contactShadow(1.2, 0.45).position.set(4.2, sandHeight(4.2, -2.4) + 0.02, -3.0);
    S.camera.fov = 38;
    S.camera.position.set(3.4, 2.6, 6.6);
    S.target.set(-0.3, 0.15, -0.5);
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        su.uTime!.value = t;
        su.uOn!.value = on ? 1 : 0;
        umbrella.rotation.z = 0.16 + Math.sin((t / LOOP) * Math.PI * 2 * 2) * 0.02;
      },
      hud(t, on) {
        return {
          tag: on ? "泡の帯が寄せては返す" : "水と砂の硬い境目",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 波 2 回/loop`,
            on ? `foam ${fmt.num(u.uFoam!.value)} · 振幅 ${fmt.num(u.uWave!.value)}m` : "泡なし・濡れ砂なし",
          ],
        };
      },
      select: [water],
      uniforms: [
        { key: "uFoam", label: "泡の強さ", min: 0, max: 2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uFoam!.value = v) },
        { key: "uWave", label: "汀の振幅", min: 0.05, max: 0.8, step: 0.02, value: 0.35, unit: "m", digits: 2, apply: (v) => { u.uWave!.value = v; su.uWave!.value = v; } },
      ],
    };
  },
};
export default demo;
