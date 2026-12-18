/* 電撃アーク。2 本の電極の間を折れ曲がった放電がつなぐ。比較の off は「電極だけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { fract, hash1 } from "../../kit/math";
import {
  ARC_LOOP, ELECTRODE_L, ELECTRODE_R, arcBranch, arcMeasure, arcPoints, arcStep,
} from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "electric-arc",
  still: 0.8,
  setup(S) {
    const studio = S.studio({
      floor: "plain", keyAzimuth: -35, keyElevation: 48, keyIntensity: 1.5,
      rim: 0.7, env: 0.2, fogNear: 9, fogFar: 24,
      focus: new THREE.Vector3(0, 1.2, 0),
    });

    // 実験台と電極(絶縁碍子の柱+横向きの金属棒+球の先端)
    const table = S.props.block(4.4, 0.18, 1.6, S.mat.matte("graphite"));
    table.position.y = 0.55;
    S.scene.add(table);
    for (const x of [-1.9, 1.9]) {
      const leg = S.props.block(0.16, 0.55, 1.2, S.mat.matte("ink"));
      leg.position.set(x, 0, 0);
      S.scene.add(leg);
    }
    const electrode = (tip: THREE.Vector3, dir: 1 | -1) => {
      const g = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.82, 20), S.mat.ceramic("#7a4a3a"));
      post.position.set(tip.x + dir * 0.55, 1.14, 0);
      post.castShadow = true;
      for (let i = 0; i < 3; i++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.028, 10, 24), S.mat.ceramic("#8a5a44"));
        rib.rotation.x = Math.PI / 2;
        rib.position.set(tip.x + dir * 0.55, 0.92 + i * 0.2, 0);
        g.add(rib);
      }
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 16), S.mat.chrome());
      rod.rotation.z = Math.PI / 2;
      rod.position.set(tip.x + dir * 0.28, tip.y, 0);
      rod.castShadow = true;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 18), S.mat.chrome());
      ball.position.copy(tip);
      ball.castShadow = true;
      g.add(post, rod, ball);
      S.scene.add(g);
      return ball;
    };
    const ballL = electrode(ELECTRODE_L, -1);
    electrode(ELECTRODE_R, 1);
    const shadow = studio.contactShadow(2.4, 0.45);
    shadow.position.y = 0.003;

    // 放電の線: 区間ごとの円柱(白い芯+紫の外側)。枝 2 本も同じ作り
    const coreMat = S.mat.glow("#ffffff", 4.5);
    const haloMat = new THREE.MeshBasicMaterial({
      color: "#9a8cff", transparent: true, opacity: 0.35,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const segGeo = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
    const mkSegs = (n: number) => {
      const arr: { core: THREE.Mesh; halo: THREE.Mesh }[] = [];
      for (let i = 0; i < n; i++) {
        const core = new THREE.Mesh(segGeo, coreMat);
        const halo = new THREE.Mesh(segGeo, haloMat);
        S.scene.add(core, halo);
        arr.push({ core, halo });
      }
      return arr;
    };
    const mainSegs = mkSegs(24);
    const branchSegs = [mkSegs(6), mkSegs(6)];
    const up = new THREE.Vector3(0, 1, 0);
    const dirV = new THREE.Vector3();
    const place = (
      segs: { core: THREE.Mesh; halo: THREE.Mesh }[],
      pts: THREE.Vector3[],
      coreR: number,
      haloR: number,
      visible: boolean,
    ) => {
      segs.forEach((s, i) => {
        const a = pts[i]!;
        const b = pts[i + 1]!;
        dirV.subVectors(b, a);
        const len = dirV.length();
        for (const [mesh, r] of [[s.core, coreR], [s.halo, haloR]] as const) {
          mesh.visible = visible;
          mesh.position.copy(a).addScaledVector(dirV, 0.5);
          mesh.quaternion.setFromUnitVectors(up, dirV.clone().normalize());
          mesh.scale.set(r, len, r);
        }
      });
    };

    // 放電の光(形と一緒に跳ねる)
    const arcLight = new THREE.PointLight("#b9a8ff", 0, 7, 1.6);
    arcLight.position.set(0, 1.6, 0.4);
    S.scene.add(arcLight);

    S.camera.fov = 36;
    S.camera.position.set(0.4, 2.0, 5.0);
    S.target.set(0, 1.35, 0);

    return {
      update(t, on) {
        const pts = arcPoints(t);
        place(mainSegs, pts, 0.012, 0.045, on);
        place(branchSegs[0]!, arcBranch(t, 8, 101), 0.007, 0.028, on);
        place(branchSegs[1]!, arcBranch(t, 16, 211), 0.007, 0.028, on);
        const flicker = 0.55 + hash1(arcStep(t), 83) * 0.9;
        arcLight.intensity = on ? 14 * flicker : 0;
        haloMat.opacity = on ? 0.22 + 0.25 * flicker : 0;
      },
      hud(t, on) {
        const ms = arcMeasure(t);
        return {
          tag: on ? "折れ曲がって明滅する放電の線" : "放電していない電極だけ",
          lines: [
            `t ${fmt.sec(fract(t / ARC_LOOP) * ARC_LOOP)} / ${ARC_LOOP}s · step ${ms.step}/48`,
            on
              ? `arc length ${fmt.num(ms.length)} m · max displacement ${fmt.num(ms.maxDisp)} m`
              : "arc off · electrodes only",
          ],
        };
      },
      select: [ballL],
    };
  },
};
export default demo;
