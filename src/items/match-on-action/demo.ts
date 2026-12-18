/* 動作の途中で切ってつなぐ。撮影スタジオに室内と屋上の2つの舞台を並べ、
   跳躍の真っ最中に主役が室内から屋上へ移っても(カット)、もう一方の舞台に
   同じ姿勢のゴーストが残るので、動作がつながっていることが1枚でも読める(on)。
   off は着地して止まってから移る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 10;
const JUMP = 2.5; // 1 回の跳躍サイクル(秒)。ループに 4 回
const STAGE_X = 2.75; // 左右の舞台の中心

const demo: Demo = {
  id: "match-on-action",
  still: 1.35,
  setup(S) {
    S.studio({
      floor: "plain",
      keyAzimuth: -35,
      keyElevation: 48,
      shadowExtent: 9,
      focus: new THREE.Vector3(0, 1.2, 0),
    });

    // 左の舞台: 室内セット
    const room = new THREE.Group();
    room.position.x = -STAGE_X;
    const wallMat = S.track(new THREE.MeshStandardMaterial({ color: "#cbb99e", roughness: 0.95 }));
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5), wallMat);
    backWall.position.set(0, 2.5, -3.4);
    backWall.receiveShadow = true;
    room.add(backWall);
    const winMat = S.track(new THREE.MeshStandardMaterial({
      color: "#dfeef5", emissive: "#bcd9ea", emissiveIntensity: 0.9,
    }));
    for (const x of [-1.5, 1.5]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.1), winMat);
      win.position.set(x, 2.5, -3.35);
      room.add(win);
    }
    const sofa = S.props.block(2.0, 0.85, 1.0, S.mat.ceramic("#7a4a3a"));
    sofa.position.set(-1.45, 0, -2.2);
    const shelf = S.props.block(1.1, 2.2, 0.45, S.mat.ceramic("#6b4a33"));
    shelf.position.set(1.85, 0, -2.6);
    const rug = new THREE.Mesh(
      new THREE.CircleGeometry(1.45, 40).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#8e4a52", roughness: 1 })),
    );
    rug.position.y = 0.02;
    rug.receiveShadow = true;
    room.add(sofa, shelf, rug);
    S.scene.add(room);

    // 右の舞台: 屋上セット
    const roof = new THREE.Group();
    roof.position.x = STAGE_X;
    const skyMat = S.track(new THREE.MeshBasicMaterial({ color: "#9fc6e0", fog: false }));
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.5), skyMat);
    sky.position.set(0, 3.2, -5.2);
    roof.add(sky);
    const cityMat = S.track(new THREE.MeshStandardMaterial({ color: "#7d8a96", roughness: 0.95 }));
    for (let i = 0; i < 9; i++) {
      const h = 1.6 + ((i * 53) % 5) * 0.55;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.85, h, 1.0), cityMat);
      b.position.set(-2.4 + i * 0.6, h / 2 - 0.4, -4.4 - (i % 3) * 0.5);
      roof.add(b);
    }
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.75, 0.35), S.mat.matte("stone"));
    parapet.position.set(0, 0.37, -3.2);
    parapet.castShadow = true;
    parapet.receiveShadow = true;
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.5, 20), S.mat.ceramic("#8a6a4e"));
    tank.position.set(1.9, 0.75, -2.3);
    tank.castShadow = true;
    const crate = S.props.block(0.9, 0.9, 0.9, S.mat.ceramic("#b08a5a"));
    crate.position.set(-1.85, 0, -1.9);
    roof.add(parapet, tank, crate);
    S.scene.add(roof);

    // 跳ぶ人物(関節つきの簡易フィギュア)。主役と、カットの相手側に残るゴースト
    const makePerson = (cloth: THREE.Material, skin: THREE.Material, legMat: THREE.Material) => {
      const person = new THREE.Group();
      const hips = new THREE.Group();
      hips.position.y = 0.92;
      person.add(hips);
      const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.42, 8, 20), cloth);
      torso.position.y = 0.34;
      torso.castShadow = true;
      hips.add(torso);
      const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), skin);
      headMesh.position.y = 0.82;
      headMesh.castShadow = true;
      hips.add(headMesh);
      const limbs: { group: THREE.Group; side: number; arm: boolean }[] = [];
      for (const side of [-1, 1]) {
        const armG = new THREE.Group();
        armG.position.set(side * 0.27, 0.56, 0);
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.52, 6, 14), cloth);
        arm.position.y = -0.32;
        arm.castShadow = true;
        armG.add(arm);
        hips.add(armG);
        limbs.push({ group: armG, side, arm: true });
        const legG = new THREE.Group();
        legG.position.set(side * 0.13, -0.05, 0);
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.62, 6, 14), legMat);
        leg.position.y = -0.42;
        leg.castShadow = true;
        legG.add(leg);
        hips.add(legG);
        limbs.push({ group: legG, side, arm: false });
      }
      return { person, hips, limbs };
    };
    type Person = ReturnType<typeof makePerson>;
    const hero = makePerson(
      S.mat.ceramic("teal"),
      S.track(new THREE.MeshStandardMaterial({ color: "#e8bfa5", roughness: 0.65 })),
      S.mat.ceramic("graphite"),
    );
    hero.person.scale.setScalar(1.12);
    S.scene.add(hero.person);
    const ghostMat = S.track(new THREE.MeshBasicMaterial({
      color: "#bfe9ff", transparent: true, opacity: 0.38, depthWrite: false,
    }));
    const ghost = makePerson(ghostMat, ghostMat, ghostMat);
    ghost.person.scale.setScalar(1.12);
    ghost.person.traverse((o) => { o.castShadow = false; });
    S.scene.add(ghost.person);

    S.camera.fov = 40;
    S.camera.position.set(0, 2.05, 8.1);
    S.target.set(0, 1.35, 0);

    // 跳躍の位相: しゃがむ→跳ぶ→着地→静止。cut は on が空中、off が静止中
    const pose = (t: number) => {
      const tt = ((t % JUMP) + JUMP) % JUMP;
      const crouch = smoothstep(0.1, 0.55, tt) - smoothstep(0.55, 0.8, tt);
      const air = clamp((tt - 0.7) / 1.05, 0, 1);
      const height = tt > 0.7 && tt < 1.75 ? Math.sin(air * Math.PI) * 1.05 : 0;
      const land = smoothstep(1.75, 1.95, tt) - smoothstep(2.05, 2.3, tt);
      return { tt, crouch, height, land, air };
    };
    const applyPose = (p: Person, t: number) => {
      const { crouch, height, land } = pose(t);
      const squash = crouch * 0.32 + land * 0.26;
      p.hips.position.y = 0.92 - squash + height;
      p.hips.rotation.x = crouch * 0.35 - height * 0.12 + land * 0.2;
      for (const limb of p.limbs) {
        if (limb.arm) {
          limb.group.rotation.x = lerp(crouch * 0.9, -2.6, clamp(height, 0, 1)) + land * 0.6;
          limb.group.rotation.z = limb.side * (0.15 + height * 0.55);
        } else {
          limb.group.rotation.x = -crouch * 1.15 + height * 0.85 - land * 0.9;
        }
      }
    };

    return {
      update(t, on) {
        const { tt } = pose(t);
        const cycle = Math.floor(t / JUMP);
        // カット時刻: on は跳躍の頂点付近(1.2s)、off は静止中(2.35s)
        const cutAt = on ? 1.2 : 2.35;
        const shot = (cycle + (tt >= cutAt ? 1 : 0)) % 2; // 0=室内 1=屋上
        // 主役は現在のショットの舞台へ、ゴーストは相手側の舞台に同じ姿勢で残る
        hero.person.position.x = shot === 0 ? -STAGE_X : STAGE_X;
        ghost.person.position.x = shot === 0 ? STAGE_X : -STAGE_X;
        applyPose(hero, t);
        applyPose(ghost, t);
      },
      hud(t, on) {
        const { tt, height } = pose(t);
        const cycle = Math.floor(t / JUMP);
        const cutAt = on ? 1.2 : 2.35;
        const shot = (cycle + (tt >= cutAt ? 1 : 0)) % 2;
        return {
          tag: on ? "跳躍の途中で室内→屋上へ切れる" : "着地して止まってから画が替わる",
          lines: [
            `ショット ${shot === 0 ? "室内" : "屋上"} · 跳躍の高さ ${fmt.num(height)} m`,
            `カット位置 ${on ? "空中 1.20s" : "静止中 2.35s"} · 周期内 ${fmt.sec(tt)}`,
          ],
        };
      },
      select: [hero.person],
    };
  },
};
export default demo;
