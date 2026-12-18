
/* タイムストップ。落ちる球と羽根が空中で止まり、色が冷たく沈んでから再開する。off は落ち続ける。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TSTOP, timeStopState } from "./three";
import type { Demo, Stage } from "../../demos/types";
import { armGeometry, legGeometry, torsoGeometry } from "../../kit/body";

type Rig = {
  group: THREE.Group;
  armL: THREE.Group; armR: THREE.Group;
  legL: THREE.Group; legR: THREE.Group;
  torso: THREE.Group;
};
/** 関節で動かせるマネキン(高さ約1.7、+z を向く)。肩・股関節・胴が回る */
function makeRig(S: Stage, color: string): Rig {
  const group = new THREE.Group();
  const m = S.mat.ceramic(color);
  const joint = S.mat.ceramic("stone");
  const torso = new THREE.Group();
  torso.position.y = 0.88;
  const chest = new THREE.Mesh(torsoGeometry(0.17, 0.34), m);
  chest.position.y = 0.30;
  chest.scale.set(1.15, 1, 0.78);
  const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), joint);
  hips.scale.set(1.2, 0.7, 0.9);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 18), m);
  head.scale.set(0.92, 1.12, 1);
  head.position.y = 0.74;
  torso.add(chest, hips, head);
  group.add(torso);
  const limb = (x: number, y: number, r: number, len: number, parent: THREE.Group) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const mesh = new THREE.Mesh(r > 0.07 ? legGeometry(r, len, "z") : armGeometry(r, len), m);
    mesh.position.y = -(len / 2 + r * 0.6);
    mesh.castShadow = true;
    pivot.add(mesh);
    parent.add(pivot);
    return pivot;
  };
  const armL = limb(-0.30, 0.52, 0.06, 0.5, torso);
  const armR = limb(0.30, 0.52, 0.06, 0.5, torso);
  const legL = limb(-0.13, 0, 0.085, 0.62, group);
  legL.position.y = 0.88;
  const legR = limb(0.13, 0, 0.085, 0.62, group);
  legR.position.y = 0.88;
  group.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  return { group, armL, armR, legL, legR, torso };
}

const demo: Demo = {
  id: "time-stop",
  still: 2.3,
  setup(S) {
    const studio = S.studio({ floor: "plain", keyAzimuth: -38, keyElevation: 46, env: 0.3, focus: new THREE.Vector3(0, 1.5, 0) });
    const rig = makeRig(S, "#7a4a8f");
    rig.group.position.set(-1.55, 0, 0.45);
    rig.group.rotation.y = Math.PI / 2.4;
    rig.armR.rotation.x = -1.5;
    S.scene.add(rig.group);
    const balls: THREE.Mesh[] = [];
    const ballDefs = [
      { x: -0.45, z: -0.2, r: 0.30, c: "#ff6f61", delay: 0 },
      { x: 0.35, z: 0.25, r: 0.22, c: "#ffb056", delay: 0.12 },
      { x: 1.05, z: -0.35, r: 0.26, c: "#3fd8c7", delay: 0.24 },
    ] as const;
    for (const d of ballDefs) {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(d.r, 36, 24), S.mat.ceramic(d.c));
      ball.castShadow = true;
      ball.position.set(d.x, TSTOP.top, d.z);
      balls.push(ball);
      S.scene.add(ball);
      const shadow = studio.contactShadow(d.r * 1.5, 0.45);
      shadow.position.set(d.x, 0.004, d.z);
    }
    // 羽根: 潰した円錐
    const feather = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.62, 14), S.mat.ceramic("#e8e2d4"));
    feather.scale.set(1, 1, 0.28);
    feather.castShadow = true;
    feather.position.set(0.75, TSTOP.top, 0.55);
    S.scene.add(feather);
    // 停止の瞬間に広がる輪
    const ringMat = new THREE.MeshBasicMaterial({
      color: "#9fd4ff", transparent: true, opacity: 0,
      side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 72), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 1.7;
    S.scene.add(ring);
    // 棚(物が落ちてくる元)
    const shelf = S.props.block(3.0, 0.1, 0.8, S.mat.matte("#5a4230"));
    shelf.position.set(0.3, 3.28, -0.1);
    S.scene.add(shelf);
    S.camera.fov = 40;
    S.camera.position.set(0.4, 2.1, 5.6);
    S.target.set(0, 1.55, 0);
    const warm = new THREE.Color("#fff3e6");
    const coldCol = new THREE.Color("#8fb8ff");
    return {
      update(t, on) {
        const s = timeStopState(t, on);
        balls.forEach((ball, i) => {
          const d = ballDefs[i]!;
          const bs = timeStopState(t, on, d.delay);
          ball.position.y = bs.y;
          ball.rotation.z = (bs.frozen ? TSTOP.stopStart + d.delay : t) * (1 + i * 0.4); // 停止中は止まった瞬間の角度で固定(前状態に依存しない)
        });
        const fs = timeStopState(t, on, 0.3);
        feather.position.y = fs.y + 0.25;
        feather.rotation.z = fs.frozen ? 0.7 : Math.sin(t * 2.4) * 0.55;
        feather.position.x = 0.75 + (fs.frozen ? 0.12 : Math.sin(t * 1.7) * 0.18);
        // 停止中は光を冷たく落とす
        studio.key.color.copy(warm).lerp(coldCol, s.cold);
        studio.key.intensity = 2.6 - s.cold * 1.1;
        const tt = ((t % TSTOP.loop) + TSTOP.loop) % TSTOP.loop;
        const ringAge = tt - TSTOP.stopStart;
        if (on && ringAge >= 0 && ringAge < 0.7) {
          ring.visible = true;
          ring.scale.setScalar(0.4 + ringAge * 4.2);
          ringMat.opacity = 0.75 * (1 - ringAge / 0.7);
        } else {
          ring.visible = false;
        }
        rig.armR.rotation.x = -1.5 + (s.frozen ? Math.sin(t * 3) * 0.05 : 0);
      },
      hud(t, on) {
        const s = timeStopState(t, on);
        const tt = ((t % TSTOP.loop) + TSTOP.loop) % TSTOP.loop;
        return {
          tag: on ? (s.frozen ? "空中で止まる" : "タイムストップ") : "落ち続ける",
          lines: [
            `t ${fmt.sec(tt)} / ${TSTOP.loop}s`,
            `${s.label} · 高さ ${fmt.num(s.y)} · 落下速度 ${fmt.num(s.speed)} /s`,
          ],
        };
      },
      select: [balls[0]!],
    };
  },
};
export default demo;
