/* まばたきと視線の跳躍。顔のクローズアップで、光る対象へ視線が跳ぶ瞬間に
   まばたきが重なる(on)。off は視線が滑らかに流れ、まばたきも別の時刻に起きる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
// 注視対象(顔の前に浮かぶ光の玉)の位置。視線はこの順に巡る
const TARGETS: [number, number][] = [
  [-1.95, 2.55],
  [1.95, 2.65],
  [1.75, 1.05],
  [-1.85, 1.15],
];

const demo: Demo = {
  id: "blink-saccade-coordination",
  still: 1.6,
  setup(S) {
    S.studio({
      floor: "none",
      keyAzimuth: -20,
      keyElevation: 40,
      keyIntensity: 2.2,
      env: 0.4,
      focus: new THREE.Vector3(0, 1.8, 0),
    });

    const head = new THREE.Group();
    head.position.set(0, 1.75, 0);
    S.scene.add(head);
    const skin = S.track(new THREE.MeshStandardMaterial({ color: "#e8bfa5", roughness: 0.65 }));
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.85, 48, 36), skin);
    skull.scale.set(0.86, 1.05, 0.92);
    skull.castShadow = true;
    head.add(skull);
    // 髪(上半分を覆う球殻)
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 48, 24, 0, TAU, 0, Math.PI * 0.52),
      S.track(new THREE.MeshStandardMaterial({ color: "#3a2a22", roughness: 0.9 })),
    );
    hair.scale.set(0.88, 1.06, 0.94);
    hair.position.set(0, 0.2, -0.06);
    hair.rotation.x = -0.22;
    head.add(hair);
    // 鼻と口
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 16), skin);
    nose.position.set(0, -0.12, 0.8);
    nose.rotation.x = Math.PI / 2 + 0.35;
    head.add(nose);
    const mouth = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.028, 10, 32, Math.PI),
      S.track(new THREE.MeshStandardMaterial({ color: "#b06a5e", roughness: 0.7 })),
    );
    mouth.position.set(0, -0.42, 0.72);
    mouth.rotation.set(0.25, 0, Math.PI);
    head.add(mouth);

    // 目: 白目・虹彩・瞳・上まぶた
    const eyes: { iris: THREE.Group; lid: THREE.Mesh }[] = [];
    for (const side of [-1, 1]) {
      const eye = new THREE.Group();
      eye.position.set(side * 0.31, 0.14, 0.7);
      const white = new THREE.Mesh(
        new THREE.SphereGeometry(0.155, 32, 24),
        S.track(new THREE.MeshStandardMaterial({ color: "#f6f2ea", roughness: 0.25 })),
      );
      white.scale.set(1.15, 0.82, 0.55);
      eye.add(white);
      const iris = new THREE.Group();
      const irisDisc = new THREE.Mesh(
        new THREE.CircleGeometry(0.072, 32),
        S.track(new THREE.MeshStandardMaterial({ color: "#4a3220", roughness: 0.3 })),
      );
      irisDisc.position.z = 0.082;
      const pupil = new THREE.Mesh(
        new THREE.CircleGeometry(0.034, 24),
        S.track(new THREE.MeshBasicMaterial({ color: "#0a0a0a" })),
      );
      pupil.position.z = 0.086;
      iris.add(irisDisc, pupil);
      eye.add(iris);
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.165, 32, 16), skin);
      lid.scale.set(1.18, 0.12, 0.6);
      lid.position.set(0, 0.13, 0.01);
      eye.add(lid);
      // 眉
      const brow = new THREE.Mesh(
        new THREE.TorusGeometry(0.17, 0.03, 8, 24, Math.PI * 0.8),
        S.track(new THREE.MeshStandardMaterial({ color: "#3a2a22", roughness: 0.9 })),
      );
      brow.position.set(0, 0.2, 0.06);
      brow.rotation.z = Math.PI * 0.1;
      eye.add(brow);
      head.add(eye);
      eyes.push({ iris, lid });
    }

    // 注視対象の光の玉
    const orbs = TARGETS.map(([x, y], i) => {
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 20, 14),
        S.mat.glow(i % 2 ? "amber" : "teal", 0.7),
      );
      orb.position.set(x, y, 0.55);
      S.scene.add(orb);
      return orb;
    });

    S.camera.fov = 36;
    S.camera.position.set(0.3, 2.0, 5.6);
    S.target.set(0, 1.8, 0);

    // 1 秒ごとに次の対象へ。跳躍は区間の頭 0.09 秒、まばたきはその中心に重ねる
    const gazeAt = (t: number, on: boolean) => {
      const tt = ((t % LOOP) + LOOP) % LOOP;
      const idx = Math.floor(tt) % TARGETS.length;
      const next = TARGETS[(idx + 1) % TARGETS.length]!;
      const cur = TARGETS[idx]!;
      const frac = tt - Math.floor(tt);
      let gx: number, gy: number, lidClose: number;
      if (on) {
        // 跳躍: 0.86〜0.95 で一気に移り、まばたきは 0.905 中心
        const jump = smoothstep(0.86, 0.95, frac);
        gx = lerp(cur[0], next[0], jump);
        gy = lerp(cur[1], next[1], jump);
        lidClose = Math.exp(-Math.pow((frac - 0.905) / 0.035, 2));
      } else {
        // 滑らかな追従 + 区間真ん中のまばたき(跳躍と無関係)
        const drift = smoothstep(0.15, 0.95, frac);
        gx = lerp(cur[0], next[0], drift);
        gy = lerp(cur[1], next[1], drift);
        lidClose = Math.exp(-Math.pow((frac - 0.5) / 0.035, 2));
      }
      return { gx, gy, lidClose, idx, frac };
    };

    return {
      update(t, on) {
        const { gx, gy, lidClose, idx, frac } = gazeAt(t, on);
        // 視線方向を虹彩の寄せと頭の小さな向きに変換
        const yaw = clamp(gx / 2.2, -0.7, 0.7);
        const pitch = clamp((gy - 1.9) / 2.2, -0.4, 0.4);
        for (const e of eyes) {
          e.iris.position.set(yaw * 0.085, pitch * 0.07, 0);
          e.lid.position.y = lerp(0.13, 0.0, lidClose);
          e.lid.scale.y = lerp(0.12, 0.85, lidClose);
        }
        head.rotation.y = yaw * 0.35;
        head.rotation.x = -pitch * 0.3;
        // 今見ている対象だけ強く光る
        const active = frac > 0.9 && on ? (idx + 1) % TARGETS.length : idx;
        orbs.forEach((orb, i) => {
          const m = orb.material as THREE.MeshStandardMaterial;
          m.emissiveIntensity = i === active ? 3.2 : 0.55;
          orb.scale.setScalar(i === active ? 1.35 : 1);
        });
      },
      hud(t, on) {
        const { gx, gy, lidClose } = gazeAt(t, on);
        const gazeDeg = THREE.MathUtils.radToDeg(Math.atan2(gx, 2.2));
        return {
          tag: on ? "視線の跳躍にまばたきが重なる" : "視線が滑らかに流れ、まばたきは別時刻",
          lines: [
            `視線 ${fmt.num(gazeDeg, 0)}° · 対象 y ${fmt.num(gy)}`,
            `まぶた閉じ ${fmt.pct(lidClose)} · 跳躍 ${on ? "0.09s" : "なし(追従)"}`,
          ],
        };
      },
      select: [head],
    };
  },
};
export default demo;
