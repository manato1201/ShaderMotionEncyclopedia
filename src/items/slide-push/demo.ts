/* 押し出しの場面転換。場面Bが右から入って場面Aを左へ押し出す。
   比較の off は「切り替える(瞬間に差し替わる)」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { pushPositions, pushProgress } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "slide-push",
  still: 2.4,
  setup(S) {
    S.studio({ keyAzimuth: -40, keyElevation: 45, shadowExtent: 9 });

    const panel = (color: "graphite" | "stone") => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 3.0, 0.12),
        S.mat.matte(color),
      );
      m.position.set(0, 1.5, -0.9);
      return m;
    };

    const sceneA = new THREE.Group();
    sceneA.add(panel("graphite"));
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.1, 48),
      S.mat.glow("amber", 1.4),
    );
    disc.rotation.x = Math.PI / 2;
    disc.position.set(0, 1.7, -0.7);
    sceneA.add(disc);
    const figA = S.props.figure("bone");
    figA.position.set(-1.3, 0, -0.4);
    sceneA.add(figA);

    const sceneB = new THREE.Group();
    sceneB.add(panel("stone"));
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.08, 16, 64),
      S.mat.glow("teal", 1.4),
    );
    ring.position.set(0, 1.7, -0.7);
    sceneB.add(ring);
    const ped = S.props.pedestal(0.65, 0.5, "teal");
    ped.position.set(1.3, 0, -0.4);
    sceneB.add(ped);
    S.scene.add(sceneA, sceneB);

    S.camera.position.set(0, 1.8, 6.6);
    S.camera.fov = 42;
    S.target.set(0, 1.4, 0);

    return {
      update(t, on) {
        const u = pushProgress(t);
        const p = pushPositions(on ? u : Math.round(u));
        sceneA.position.x = p.a;
        sceneB.position.x = p.b;
      },
      hud(t, on) {
        const u = pushProgress(t);
        return {
          tag: on ? "新しい場面が古い場面を押し出す" : "切り替える",
          lines: [on ? `進み ${fmt.pct(u)} · 境目 x ${fmt.num(pushPositions(u).a + 2.2)}` : `場面 ${Math.round(u) === 0 ? "A" : "B"}`],
        };
      },
    };
  },
};
export default demo;
