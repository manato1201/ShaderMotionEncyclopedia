/* 球面調和のライトプローブ(SH)。比較の off は「平行光の拡散だけ」、on は「SH 9 係数の環境光」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createLightProbeSphericalMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "light-probe-spherical",
  still: 2.5,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -35, keyElevation: 48, keyIntensity: 1.2, rim: 0.3, env: 0.08, focus: new THREE.Vector3(0, 0.8, 0) });
    const mat = studio.bind(
      S.track(createLightProbeSphericalMaterial({ base: "#e4dfd6", accent: "#3fd8c7" })),
    );
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;

    const stage = new THREE.Group();
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.95, 0.08, 96), S.mat.matte("graphite"));
    disk.position.y = 0.04;
    disk.receiveShadow = true;
    const edge = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.008, 8, 160), S.mat.glow("teal", 1.6));
    edge.rotation.x = Math.PI / 2;
    edge.position.y = 0.082;
    stage.add(disk, edge);
    const hero = new THREE.Mesh(new THREE.SphereGeometry(0.66, 72, 54), mat);
    hero.position.set(0, 0.88, 0);
    hero.castShadow = true;
    const smallL = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 36), mat);
    smallL.position.set(-1.15, 0.5, 0.25);
    const smallR = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 36), mat);
    smallR.position.set(1.15, 0.5, 0.25);
    stage.add(hero, smallL, smallR);
    const markers = new THREE.Group();
    markers.position.y = 0.88;
    const markerDefs: [string, number, number, number][] = [
      ["amber", 1.65, 0.45, 0.4],
      ["teal", -0.5, 1.15, -1.2],
      ["violet", -1.5, -0.35, 0.7],
    ];
    for (const [c, x, y, z] of markerDefs) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 18), S.mat.glow(c, 2.8));
      m.position.set(x, y, z);
      markers.add(m);
    }
    stage.add(markers);
    S.scene.add(stage, S.props.mark(1.6, "teal"));

    S.camera.fov = 32;
    S.camera.position.set(0.4, 1.55, 5.0);
    S.target.set(0, 0.9, 0);

    return {
      update(t, on) {
        const a = (t / 10) * TAU;
        // 舞台は止め、光や遮蔽物を動かす
        u.uOn!.value = on ? 1 : 0;
        markers.rotation.y = a;
        u.uProbeAngle!.value = a;
      },
      hud(t, on) {
        return {
          tag: on ? "SH 9 係数で環境光を復元する" : "平行光の拡散だけ",
          lines: [
            `exposure ${fmt.num(u.uExposure!.value)} · band2 ${fmt.num(u.uBand2!.value)}`,
            `probe ${fmt.deg(((t / 10) * 360) % 360)}`,
          ],
        };
      },
      select: [hero],
      uniforms: [
        { key: "uExposure", label: "環境光の強さ", min: 0.2, max: 2.0, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uExposure!.value = v) },
        { key: "uBand2", label: "2 次の項の重み", min: 0.0, max: 1.5, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uBand2!.value = v) },
      ],
    };
  },
};
export default demo;
