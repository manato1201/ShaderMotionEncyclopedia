
/* スラッシュエフェクト。剣を振り下ろすと光の軌跡と火花が出る。off は振りだけ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import { SLASH, slashState } from "./three";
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
  id: "slash-effect",
  still: 1.2,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -38, keyElevation: 46, env: 0.3, focus: new THREE.Vector3(0, 1.2, 0) });
    const rig = makeRig(S, "#3a4a6b");
    rig.group.position.set(-0.85, 0, 0.15);
    rig.group.rotation.y = Math.PI / 2.6;
    S.scene.add(rig.group);
    // 剣: 右手の先に刃と鍔
    const sword = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.05, 0.09), S.mat.chrome());
    blade.position.y = -0.62;
    blade.castShadow = true;
    const guard = S.props.block(0.2, 0.035, 0.05, S.mat.metal("#b08a3e"));
    guard.position.y = -0.12;
    sword.add(blade, guard);
    sword.position.set(0, -0.62, 0);
    rig.armR.add(sword);
    rig.armL.rotation.x = -0.5;
    rig.legL.rotation.x = 0.35;
    rig.legR.rotation.x = -0.3;
    // 藁人形
    const dummy = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.5, 12), S.mat.matte("#6b4a33"));
    post.position.y = 0.75;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.95, 18), S.mat.matte("#c9a85c"));
    body.position.y = 1.15;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), S.mat.matte("#c9a85c"));
    head.position.y = 1.82;
    const cross = S.props.block(0.95, 0.07, 0.07, S.mat.matte("#6b4a33"));
    cross.position.y = 1.42;
    dummy.add(post, body, head, cross);
    dummy.position.set(0.85, 0, -0.15);
    S.scene.add(dummy);
    // 三日月の軌跡
    const arcMat = new THREE.MeshBasicMaterial({
      color: "#bfe9ff", transparent: true, opacity: 0,
      side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const arc = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.6, 48, 1, -0.4, 1.9), arcMat);
    arc.position.set(0.05, 1.35, 0.05);
    arc.rotation.y = Math.PI / 2.6;
    arc.rotation.z = 0.5;
    S.scene.add(arc);
    // 火花
    const N = 40;
    const rand = rng(4242);
    const vel = Array.from({ length: N }, () => {
      const a = rand() * TAU;
      const sp = 0.8 + rand() * 1.8;
      return [Math.cos(a) * sp, rand() * 1.6, Math.sin(a) * sp] as const;
    });
    const pos = new Float32Array(N * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const sparks = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffd27a", size: 0.045, transparent: true, opacity: 0, depthWrite: false }));
    S.scene.add(sparks);
    S.camera.fov = 40;
    S.camera.position.set(0.3, 1.9, 5.2);
    S.target.set(0, 1.25, 0);
    return {
      update(t, on) {
        const s = slashState(t, on);
        rig.armR.rotation.x = s.arm;
        rig.torso.rotation.x = 0.12 + Math.max(0, s.arm) * 0.12;
        arcMat.opacity = s.arc * 0.85;
        arc.scale.setScalar(s.arcScale);
        arc.visible = s.arc > 0.01;
        dummy.rotation.z = on && s.sparkAge >= 0 && s.sparkAge < 0.5
          ? Math.sin(s.sparkAge / 0.5 * Math.PI) * 0.07 : 0;
        const age = s.sparkAge;
        const show = on && age >= 0 && age < 0.55;
        (sparks.material as THREE.PointsMaterial).opacity = show ? 1 - age / 0.55 : 0;
        for (let i = 0; i < N; i++) {
          const [vx, vy, vz] = vel[i]!;
          pos[i * 3] = 0.7 + vx * Math.max(age, 0);
          pos[i * 3 + 1] = 1.45 + vy * Math.max(age, 0) - 2.2 * age * age;
          pos[i * 3 + 2] = -0.05 + vz * Math.max(age, 0);
        }
        geo.attributes.position!.needsUpdate = true;
      },
      hud(t, on) {
        const s = slashState(t, on);
        const tt = ((t % SLASH.loop) + SLASH.loop) % SLASH.loop;
        return {
          tag: on ? "光の軌跡と火花" : "剣の振りだけ",
          lines: [`t ${fmt.sec(tt)} / ${SLASH.loop}s`, `${s.label} · 軌跡 ${fmt.pct(s.arc)}`],
        };
      },
      select: [rig.group],
    };
  },
};
export default demo;
