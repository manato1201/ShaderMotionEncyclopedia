/* パリィとガード。右の敵が剣を振り下ろし、左の守り手が盾で受ける。
   on は弾いて火花が散り敵がのけぞる。off は受け止めてよろける。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { hash1, rng } from "../../kit/math";
import { PARRY_GUARD_LOOP, parryState } from "./three";
import type { Demo, Stage } from "../../demos/types";
import { armGeometry, legGeometry, torsoGeometry } from "../../kit/body";

type Rig = {
  group: THREE.Group; torso: THREE.Group; head: THREE.Mesh;
  armL: THREE.Group; armR: THREE.Group; legL: THREE.Group; legR: THREE.Group;
};
function makeRig(S: Stage, suit: string, skin: string): Rig {
  const group = new THREE.Group();
  const torso = new THREE.Group();
  torso.position.y = 0.88;
  const chest = new THREE.Mesh(torsoGeometry(0.19, 0.36), S.mat.ceramic(suit));
  chest.position.y = 0.30;
  chest.scale.set(1.05, 1, 0.78);
  const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 18), S.mat.ceramic(suit));
  hips.scale.set(1.15, 0.72, 0.85);
  hips.position.y = 0.02;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 24), S.mat.ceramic(skin));
  head.position.y = 0.72;
  head.scale.set(0.92, 1.1, 0.95);
  torso.add(chest, hips, head);
  const limb = (x: number, y: number, r: number, len: number, mat: THREE.Material) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const mesh = new THREE.Mesh(r > 0.07 ? legGeometry(r, len, "x") : armGeometry(r, len), mat);
    mesh.position.y = -len / 2 - r * 0.4;
    pivot.add(mesh);
    return pivot;
  };
  const armMat = S.mat.ceramic(suit);
  const legMat = S.mat.ceramic("#3c4148");
  const armL = limb(-0.05, 0.50, 0.062, 0.46, armMat); armL.position.z = 0.20;
  const armR = limb(-0.05, 0.50, 0.062, 0.46, armMat); armR.position.z = -0.20;
  const legL = limb(0, 0.88, 0.082, 0.62, legMat); legL.position.z = 0.11;
  const legR = limb(0, 0.88, 0.082, 0.62, legMat); legR.position.z = -0.11;
  torso.add(armL, armR);
  group.add(torso, legL, legR);
  group.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  return { group, torso, head, armL, armR, legL, legR };
}

const demo: Demo = {
  id: "parry-guard",
  still: 2.1,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 44, env: 0.22, focus: new THREE.Vector3(0, 1.0, 0) });
    // 石畳の闘技場と柱
    const arena = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.75, 0.14, 48), S.mat.matte("#4c4a48"));
    arena.position.y = 0.07;
    arena.receiveShadow = true;
    S.scene.add(arena);
    for (const x of [-2.9, 2.9]) {
      const col = S.props.column(3.4, 0.24);
      col.position.set(x, 0, -1.3);
      S.scene.add(col);
    }
    const defender = makeRig(S, "#2e6b7a", "#e4c9a8");
    defender.group.position.set(-0.75, 0.14, 0);
    const attacker = makeRig(S, "#8a3a30", "#d8b490");
    attacker.group.position.set(0.85, 0.14, 0);
    // 攻撃側は -x を向くので足先を向け直す
    for (const leg of [attacker.legL, attacker.legR]) (leg.children[0] as THREE.Mesh).geometry.rotateY(Math.PI);
    S.scene.add(defender.group, attacker.group);
    // 盾(左腕の先)
    const shield = new THREE.Group();
    const shieldPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 36, 1, false, -0.9, 1.8), S.mat.metal("#b89a4e"));
    shieldPlate.rotation.z = Math.PI / 2;
    const shieldBoss = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), S.mat.metal("stone"));
    shieldBoss.position.x = 0.10;
    shield.add(shieldPlate, shieldBoss);
    shield.position.set(0.42, 1.15, 0);
    defender.group.add(shield);
    // 剣(敵の右腕の先、肩を軸に回る)
    const swordPivot = new THREE.Group();
    swordPivot.position.set(0, 1.38, -0.20);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.045, 0.012), S.mat.chrome());
    blade.position.x = -0.62;
    const guardBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.20, 0.04), S.mat.metal("#b89a4e"));
    guardBar.position.x = -0.16;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.20, 12), S.mat.matte("#4a3320"));
    grip.rotation.z = Math.PI / 2;
    grip.position.x = -0.05;
    swordPivot.add(blade, guardBar, grip);
    attacker.group.add(swordPivot);
    // 火花(接触点から放射状の小さな粒)
    const SPARKS = 42;
    const sparkGeo = new THREE.BufferGeometry();
    const sparkPos = new Float32Array(SPARKS * 3);
    sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({ color: "#ffd98a", size: 0.055, transparent: true, opacity: 0, depthWrite: false });
    const sparks = new THREE.Points(sparkGeo, sparkMat);
    sparks.position.set(-0.28, 1.32, 0);
    S.scene.add(sparks);
    const rand = rng(7101);
    const sparkDirs = Array.from({ length: SPARKS }, () => {
      const a = rand() * Math.PI * 2;
      const speed = 0.5 + rand() * 1.3;
      return { x: Math.cos(a) * speed, y: Math.sin(a) * speed + 0.4, z: (rand() - 0.5) * 0.7 };
    });
    const hitLight = new THREE.PointLight("#ffd98a", 0, 4, 1.8);
    hitLight.position.copy(sparks.position);
    S.scene.add(hitLight);

    S.camera.fov = 37;
    S.camera.position.set(0.2, 1.65, 4.6);
    S.target.set(0, 1.1, 0);
    let sparkAmt = 1;
    let recoilAmt = 1;
    return {
      update(t, on) {
        const st = parryState(t, on, sparkAmt, recoilAmt);
        // 敵: 剣を振り、パリィではのけぞる
        attacker.group.position.x = 0.85 + st.attackerBack;
        attacker.torso.rotation.z = -st.attackerLean;
        swordPivot.rotation.z = st.swordAngle - Math.PI / 2 + 0.55;
        attacker.armR.rotation.z = 2.2 - st.swordAngle * 0.55;
        attacker.armL.rotation.z = -0.5 - st.attackerLean * 1.4;
        attacker.legL.rotation.z = 0.38;
        attacker.legR.rotation.z = -0.42;
        // 守り手: 盾を構え、ガードでは押し込まれる
        defender.group.position.x = -0.75 - st.defenderBack;
        defender.torso.rotation.z = -st.defenderLean;
        shield.position.y = 0.85 + st.guardRaise * 0.35;
        shield.rotation.z = -0.25 + st.guardRaise * 0.25;
        defender.armL.rotation.z = -1.15 * st.guardRaise - 0.15;
        defender.armR.rotation.z = 0.45;
        defender.legL.rotation.z = -0.40;
        defender.legR.rotation.z = 0.34;
        // 火花: 接触の瞬間に放射状へ
        const age = Math.max(0, 1 - st.spark);
        for (let i = 0; i < SPARKS; i++) {
          const d = sparkDirs[i]!;
          const k = st.spark * (0.25 + hash1(i, 3) * 0.5);
          sparkPos[i * 3] = d.x * k;
          sparkPos[i * 3 + 1] = d.y * k - age * age * 0.12 * st.spark;
          sparkPos[i * 3 + 2] = d.z * k;
        }
        sparkGeo.attributes.position!.needsUpdate = true;
        sparkMat.opacity = Math.min(1, st.spark * 1.6);
        hitLight.intensity = st.spark * 16;
      },
      hud(t, on) {
        const st = parryState(t, on, sparkAmt, recoilAmt);
        return {
          tag: on ? "弾いて火花が散るパリィ" : "受け止めてよろけるガード",
          lines: [
            `t ${fmt.sec(t % PARRY_GUARD_LOOP)} / ${PARRY_GUARD_LOOP}s · 接触まで ${st.toContact >= 0 ? fmt.num(st.toContact * 1000, 0) + "ms" : "—"}`,
            on ? `spark ${fmt.num(st.spark)} · 敵ののけぞり ${fmt.deg(st.attackerLean * 57.3)}` : `守り手の後退 ${fmt.num(st.defenderBack)}m · よろけ ${fmt.deg(-st.defenderLean * 57.3)}`,
          ],
        };
      },
      select: [defender.group, attacker.group],
      uniforms: [
        { key: "sparkAmt", label: "火花の強さ", min: 0, max: 2, step: 0.1, value: 1, digits: 1, apply: (v) => (sparkAmt = v) },
        { key: "recoilAmt", label: "のけぞりの大きさ", min: 0, max: 2, step: 0.1, value: 1, digits: 1, apply: (v) => (recoilAmt = v) },
      ],
    };
  },
};
export default demo;
