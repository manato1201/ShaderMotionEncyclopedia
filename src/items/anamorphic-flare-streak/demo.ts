/* アナモルフィックフレアの横筋。夜の街で車が横切り、街灯とヘッドライトから
   水平の青い筋が伸びる。比較の off は「光源が丸くにじむだけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, phase, smoothstep } from "../../kit/math";
import { ANAMORPHIC_LOOP, STREAK_RATIO, additiveSprite, glowTexture, streakTexture } from "./three";
import type { Demo } from "../../demos/types";

type Lamp = { glow: THREE.Sprite; streak: THREE.Sprite; base: number };

const demo: Demo = {
  id: "anamorphic-flare-streak",
  still: 1.6,
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 0.5, rim: 0.4, env: 0.08, fogNear: 8, fogFar: 24, focus: new THREE.Vector3(0, 1.4, 0) });
    const streakTex = S.track(streakTexture());
    const glowTex = S.track(glowTexture());

    // 夜の建物の影と窓明かり
    const buildingMat = S.mat.matte("ink");
    const windowMat = S.mat.glow("amber", 1.1);
    const winGeo = new THREE.PlaneGeometry(0.16, 0.22);
    for (const [x, w, h] of [[-3.6, 2.2, 4.6], [-1.2, 2.0, 3.4], [1.3, 2.4, 5.2], [3.8, 2.0, 3.9]] as const) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.6), buildingMat);
      b.position.set(x, h / 2, -3.4);
      S.scene.add(b);
      for (let i = 0; i < 14; i++) {
        if ((i * 7 + Math.round(x * 10)) % 3 === 0) continue;
        const win = new THREE.Mesh(winGeo, windowMat);
        win.position.set(x - w / 2 + 0.35 + (i % 4) * (w - 0.7) / 3, 0.7 + Math.floor(i / 4) * (h - 1.2) / 3, -3.08);
        S.scene.add(win);
      }
    }
    // 濡れた路面の反射帯
    const road = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.6), S.mat.plastic("graphite"));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.01, 0.4);
    road.receiveShadow = true;
    S.scene.add(road);

    const lamps: Lamp[] = [];
    const addLight = (pos: THREE.Vector3, base: number, parent: THREE.Object3D = S.scene): Lamp => {
      const glow = new THREE.Sprite(additiveSprite(glowTex, 0.95));
      glow.position.copy(pos);
      glow.scale.setScalar(base);
      const streak = new THREE.Sprite(additiveSprite(streakTex, 0.9));
      streak.position.copy(pos);
      streak.scale.set(base * STREAK_RATIO, base * 0.55, 1);
      parent.add(glow, streak);
      const lamp = { glow, streak, base };
      lamps.push(lamp);
      return lamp;
    };

    // 街灯 3 本
    const poleMat = S.mat.metal("graphite");
    for (const x of [-3.1, 0.1, 3.3]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.9, 10), poleMat);
      pole.position.set(x, 1.45, -1.5);
      pole.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), S.mat.glow("amber", 3));
      head.position.set(x, 2.95, -1.5);
      S.scene.add(pole, head);
      addLight(new THREE.Vector3(x, 2.95, -1.45), 0.55);
    }

    // 車: 車体・キャビン・車輪・ヘッドライト 2 灯
    const car = new THREE.Group();
    const body = S.props.block(2.1, 0.42, 0.92, S.mat.plastic("coral"));
    body.position.y = 0.28;
    const cabin = S.props.block(1.05, 0.4, 0.84, S.mat.plastic("ink"));
    cabin.position.set(-0.12, 0.68, 0);
    car.add(body, cabin);
    const wheelGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.14, 24);
    wheelGeo.rotateX(Math.PI / 2);
    for (const [x, z] of [[-0.72, 0.46], [0.72, 0.46], [-0.72, -0.46], [0.72, -0.46]] as const) {
      const wheel = new THREE.Mesh(wheelGeo, S.mat.rubber());
      wheel.position.set(x, 0.21, z);
      wheel.castShadow = true;
      car.add(wheel);
    }
    car.position.set(-4.6, 0, 0.35);
    S.scene.add(car);
    const headLamps = [
      addLight(new THREE.Vector3(1.08, 0.52, 0.3), 0.42, car),
      addLight(new THREE.Vector3(1.08, 0.52, -0.3), 0.42, car),
    ];

    S.camera.fov = 38;
    S.camera.position.set(0, 1.75, 6.4);
    S.target.set(0, 1.55, -0.6);

    let streakLen = 0;
    return {
      update(t, on) {
        const u = phase(t, ANAMORPHIC_LOOP);
        // 車は左から右へ横切り、ループの頭で左端に戻る(画面外なので跳びが見えない)
        car.position.x = -4.9 + u * 9.8;
        // 筋は on のときだけ。光源が画面中心に近いほど長く伸びる
        const centerBoost = 1 - Math.abs(car.position.x) / 6;
        for (const lamp of lamps) {
          const isHead = headLamps.includes(lamp);
          const k = on ? clamp(0.45 + (isHead ? centerBoost : 0.35), 0, 1) : 0;
          lamp.streak.scale.set(lamp.base * STREAK_RATIO * k, lamp.base * 0.55, 1);
          (lamp.streak.material as THREE.SpriteMaterial).opacity = 0.9 * smoothstep(0, 0.25, k);
          lamp.glow.scale.setScalar(lamp.base * (on ? 0.8 : 1.25));
        }
        streakLen = on ? STREAK_RATIO * clamp(0.45 + centerBoost, 0, 1) : 0;
      },
      hud(t, on) {
        return {
          tag: on ? "水平の青い筋が画面を横切る" : "光源が丸くにじむだけ",
          lines: [
            `t ${fmt.sec(phase(t, ANAMORPHIC_LOOP) * ANAMORPHIC_LOOP)} / ${ANAMORPHIC_LOOP}s`,
            on ? `streak ${fmt.num(streakLen, 0)}x light diameter` : "streak 0x",
          ],
        };
      },
      select: [car],
    };
  },
};
export default demo;
