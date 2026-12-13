/* 発光の脈動。台座の上の球が呼吸のように膨らみ、床への反射も一緒に脈打つ。
   off は一定の明るさに固定する。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { pulseLevel, type GlowPulse } from "./three";
import type { Demo } from "../../demos/types";

const P: GlowPulse = { loop: 5, minLevel: 0.55, swell: 0.19 };

const demo: Demo = {
  id: "glow-pulse-light",
  still: 0.4,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -30, keyElevation: 50, shadowExtent: 7, focus: new THREE.Vector3(0, 0, 0) });
    const ped = S.props.pedestal(0.75, 0.85, "teal");
    ped.position.z = -0.3;
    S.scene.add(ped);
    const orbMat = S.mat.glow("teal", 2.6);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 32), orbMat);
    orb.position.set(0, 1.35, -0.3);
    S.scene.add(orb);
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 32, 24),
      new THREE.MeshBasicMaterial({ color: "#3fd8c7", transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    halo.position.copy(orb.position);
    S.scene.add(halo);
    for (const x of [-2.1, 2.1]) {
      const c = S.props.column(2.0, 0.15);
      c.position.set(x, 0, -1.1);
      S.scene.add(c);
    }
    const lamp = new THREE.PointLight("#3fd8c7", 18, 0, 1.5);
    lamp.position.copy(orb.position);
    S.scene.add(lamp);
    const keyColor = studio.key.color.clone(), poolColor = studio.pool.color.clone();
    const hemi0 = studio.hemi.intensity, rim0 = studio.rim.intensity, env0 = S.scene.environmentIntensity;
    const dimStudio = (on: boolean, k = 0.12, h = 0.5) => {
      studio.key.color.copy(keyColor).multiplyScalar(on ? k : 1);
      studio.pool.color.copy(poolColor).multiplyScalar(on ? 0 : 1);
      studio.hemi.intensity = hemi0 * (on ? h : 1);
      studio.rim.intensity = rim0 * (on ? 0.25 : 1);
      S.scene.environmentIntensity = env0 * (on ? 0.35 : 1);
    };
    S.camera.fov = 38;
    S.camera.position.set(2.4, 2.2, 6.2);
    S.target.set(0, 1.1, -0.3);
    return {
      update(t, on) {
        dimStudio(on, 0.2, 0.75);
        const level = pulseLevel(P, t, on ? 1 : 0);
        const s = 1 + P.swell * (level - P.minLevel) / (1 - P.minLevel);
        orb.scale.setScalar(s);
        halo.scale.setScalar(s);
        orbMat.emissiveIntensity = 2.6 * level;
        lamp.intensity = 18 * level;
      },
      hud(t, on) {
        return {
          tag: on ? "呼吸のように脈打つ" : "一定の明るさ",
          lines: [
            `明るさ ${fmt.pct(pulseLevel(P, t, on ? 1 : 0))} · 周期 ${P.loop}s`,
            `最小 ${fmt.pct(P.minLevel)} · 膨らみ +${fmt.pct(P.swell)}`,
          ],
        };
      },
      select: [orb],
      backstage: { position: new THREE.Vector3(-6, 5, 5.5), target: new THREE.Vector3(0, 1.1, -0.3) },
    };
  },
};
export default demo;
