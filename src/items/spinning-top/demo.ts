/* 独楽の歳差: 台座の上で独楽を回し、軸が円を描く様子と軸先の残像を見せる。
   比較の off は軸を固定して自転だけにする。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { topAngles, type SpinningTop } from "./three";
import type { Demo } from "../../demos/types";

const P: SpinningTop = { tiltDeg: 18, spinRev: 3, loop: 6 };
const TRAIL = 28;

const demo: Demo = {
  id: "spinning-top",
  still: 1.2,
  setup(S) {
    S.studio({ keyAzimuth: -32, keyElevation: 56, focus: new THREE.Vector3(0, 0.8, 0) });
    const ped = S.props.pedestal(0.85, 0.55, "violet");
    S.scene.add(ped, S.props.mark(1.25, "violet"));
    const top = ped.userData.top as number;

    // 独楽: 軸の先を原点に、円錐の体と軸棒
    const axis = new THREE.Group();
    axis.position.set(0, top, 0);
    const spinner = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.05, 0.42, 48), S.mat.ceramic("bone"));
    body.position.y = 0.24;
    body.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.028, 14, 64), S.mat.ceramic("violet"));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.45;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.5, 16), S.mat.metal("stone"));
    stem.position.y = 0.68;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 18), S.mat.ceramic("violet"));
    knob.position.y = 0.95;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 18, 12), S.mat.ceramic("graphite"));
    dot.position.set(0.34, 0.45, 0);
    spinner.add(body, rim, stem, knob, dot);
    axis.add(spinner);
    S.scene.add(axis);
    const trail: THREE.Mesh[] = [];
    for (let k = 0; k < TRAIL; k++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), S.mat.glow("violet", 1.7));
      S.scene.add(d);
      trail.push(d);
    }

    S.camera.fov = 34;
    S.camera.position.set(2.2, 2.1, 4.6);
    S.target.set(0, top + 0.5, 0);
    const knobAt = (t: number, on: boolean) => {
      const a = topAngles(t, P, on);
      const r = Math.sin(a.tilt) * 0.95;
      return new THREE.Vector3(
        r * Math.sin(a.precession),
        top + Math.cos(a.tilt) * 0.95,
        r * Math.cos(a.precession),
      );
    };
    return {
      update(t, on) {
        const a = topAngles(t, P, on);
        axis.rotation.set(0, a.precession, 0);
        axis.rotateX(a.tilt);
        spinner.rotation.y = a.spin;
        trail.forEach((d, k) => d.position.copy(knobAt(t - (k + 1) * 0.09, on)));
      },
      hud(t, on) {
        const a = topAngles(t, P, on);
        return {
          tag: on ? "軸が歳差で回る" : "軸を固定して回す",
          lines: [
            `傾き ${fmt.deg((a.tilt * 180) / Math.PI, 1)} · 歳差 ${fmt.deg(((a.precession * 180) / Math.PI) % 360, 0)}`,
            `自転 ${P.spinRev} 回転/s`,
          ],
        };
      },
      select: [axis],
      backstage: { position: new THREE.Vector3(-4.5, 3.2, 4), target: new THREE.Vector3(0, 1.0, 0) },
    };
  },
};
export default demo;
