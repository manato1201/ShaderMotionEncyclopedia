/* ジャイロの歳差: 支柱から横向きの軸を伸ばし、円盤の自転と軸の歳差を見せる。
   比較の off は回転なしで軸が倒れる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { gyroAngles, precessionRate, type Gyroscope } from "./three";
import type { Demo } from "../../demos/types";

const G: Gyroscope = { arm: 0.85, inertia: 0.04, spin: 4 * Math.PI, torque: 0.3948, loop: 8 };
const TRAIL = 30;

const demo: Demo = {
  id: "gyroscope-precession",
  still: 1.6,
  setup(S) {
    S.studio({ keyAzimuth: -32, keyElevation: 56, focus: new THREE.Vector3(0, 1.0, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "teal");
    S.scene.add(ped, S.props.mark(1.3, "teal"));
    const top = ped.userData.top as number;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.85, 20), S.mat.metal("stone"));
    post.position.set(0, top + 0.425, 0);
    post.castShadow = true;
    S.scene.add(post);
    const pivotY = top + 0.85;

    // 歳差で回る腕: 支点から +X へ軸を伸ばし、先に円盤
    const yaw = new THREE.Group();
    yaw.position.set(0, pivotY, 0);
    const tilt = new THREE.Group();
    yaw.add(tilt);
    const axleGeo = new THREE.CylinderGeometry(0.026, 0.026, G.arm + 0.35, 16);
    axleGeo.rotateZ(Math.PI / 2);
    const axle = new THREE.Mesh(axleGeo, S.mat.metal("stone"));
    axle.position.x = (G.arm + 0.1) / 2 - 0.1;
    axle.castShadow = true;
    tilt.add(axle);
    const rotor = new THREE.Group();
    rotor.position.x = G.arm;
    const discGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.09, 48);
    discGeo.rotateZ(Math.PI / 2);
    const disc = new THREE.Mesh(discGeo, S.mat.ceramic("bone"));
    disc.castShadow = true;
    const rimGeo = new THREE.TorusGeometry(0.36, 0.03, 14, 64);
    rimGeo.rotateY(Math.PI / 2);
    const rim = new THREE.Mesh(rimGeo, S.mat.ceramic("teal"));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 12), S.mat.ceramic("graphite"));
    dot.position.set(0, 0.36, 0);
    rotor.add(disc, rim, dot);
    tilt.add(rotor);
    const weight = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 18), S.mat.ceramic("graphite"));
    weight.position.set(G.arm + 0.28, 0, 0);
    tilt.add(weight);
    S.scene.add(yaw);
    const trail: THREE.Mesh[] = [];
    for (let k = 0; k < TRAIL; k++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), S.mat.glow("teal", 1.7));
      S.scene.add(d);
      trail.push(d);
    }

    S.camera.fov = 34;
    S.camera.position.set(2.6, 2.3, 4.8);
    S.target.set(0, pivotY - 0.1, 0);
    const tipAt = (t: number, on: boolean) => {
      const a = gyroAngles(t, G, on);
      const r = Math.cos(a.fall) * (G.arm + 0.28);
      return new THREE.Vector3(
        r * Math.cos(a.precession),
        pivotY - Math.sin(a.fall) * (G.arm + 0.28),
        -r * Math.sin(a.precession),
      );
    };
    return {
      update(t, on) {
        const a = gyroAngles(t, G, on);
        yaw.rotation.y = a.precession;
        tilt.rotation.z = -a.fall;
        rotor.rotation.x = a.spin;
        trail.forEach((d, k) => d.position.copy(tipAt(t - (k + 1) * 0.11, on)));
      },
      hud(t, on) {
        const a = gyroAngles(t, G, on);
        return {
          tag: on ? "回転あり(歳差で回る)" : "回転なし(倒れる)",
          lines: [
            on
              ? `歳差 ${fmt.deg(((a.precession * 180) / Math.PI) % 360, 0)} · Ω ${fmt.num(precessionRate(G), 3)} rad/s`
              : `倒れ ${fmt.deg((a.fall * 180) / Math.PI, 0)}`,
            on ? `L = I·ω ≈ ${fmt.num(G.inertia * G.spin)} · τ ${fmt.num(G.torque)}` : `L = 0(回転なし) · τ ${fmt.num(G.torque)}`,
          ],
        };
      },
      select: [yaw],
      backstage: { position: new THREE.Vector3(-4.5, 3.4, 4), target: new THREE.Vector3(0, 1.2, 0) },
    };
  },
};
export default demo;
