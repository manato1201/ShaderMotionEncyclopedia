/* 着地の衝撃吸収。高い台から飛び降り、膝と腰を深く曲げて沈み込みながら
   衝撃を受け止める。off は脚を伸ばしたまま硬く着地して跳ね返る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, ease, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";
import { armGeometry, limbGeometry, torsoGeometry } from "../../kit/body";

export const LOOP = 6;

const demo: Demo = {
  id: "landing-impact-absorption",
  still: 2.75,
  setup(S) {
    S.studio({
      floor: "plain", keyAzimuth: -42, keyElevation: 44, fogNear: 14, fogFar: 36,
      focus: new THREE.Vector3(0, 1.4, 0),
    });
    // 跳び箱のような台と着地マット
    const platform = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const layer = S.props.block(1.7 - i * 0.16, 0.52, 1.35 - i * 0.1, S.mat.ceramic(["#c9a86a", "#b8935a", "#a8843e"][i]!));
      layer.position.y = i * 0.52;
      platform.add(layer);
    }
    platform.position.set(-2.15, 0, 0);
    S.scene.add(platform);
    const mat1 = S.props.block(3.1, 0.14, 2.0, S.mat.ceramic("#3c6e8f"));
    mat1.position.set(0.75, 0, 0);
    S.scene.add(mat1);
    const matStripe = S.props.block(3.1, 0.145, 0.18, S.mat.ceramic("#f2ede2"));
    matStripe.position.set(0.75, 0, 0);
    S.scene.add(matStripe);
    // 背景の壁と窓
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(13, 5), S.mat.matte("#a8b2ac"));
    wall.position.set(0, 2.5, -2.9);
    wall.receiveShadow = true;
    S.scene.add(wall);
    for (const x of [-3.2, 0, 3.2]) {
      const win = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 1.5),
        new THREE.MeshBasicMaterial({ color: "#dcebf2", fog: false }),
      );
      win.position.set(x, 3.5, -2.86);
      S.scene.add(win);
    }

    // 人物(関節で姿勢を決める)
    const skin = S.mat.ceramic("#e0aa84");
    const shirt = S.mat.ceramic("#c9553e");
    const pants = S.mat.ceramic("#26303c");
    const person = new THREE.Group();
    const torso = new THREE.Mesh(torsoGeometry(0.29, 0.48), shirt);
    torso.scale.set(1.15, 1, 0.8);
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 20), skin);
    head.scale.set(0.92, 1.1, 0.98);
    head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 14, 0, Math.PI * 2, 0, 1.65), S.mat.matte("#2c2118"));
    hair.scale.copy(head.scale);
    person.add(torso, head, hair);
    const limbs: { thigh: THREE.Mesh; shin: THREE.Mesh; shoe: THREE.Mesh; arm: THREE.Mesh; side: number }[] = [];
    for (const s of [-1, 1]) {
      const thigh = new THREE.Mesh(limbGeometry(0.125, 0.55).rotateX(Math.PI), pants);
      const shin = new THREE.Mesh(limbGeometry(0.095, 0.55).rotateX(Math.PI), skin);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.17), S.mat.ceramic("#f2ede2"));
      const arm = new THREE.Mesh(armGeometry(0.085, 0.55).rotateX(Math.PI), skin);
      for (const m of [thigh, shin, shoe, arm]) {
        m.castShadow = true;
        person.add(m);
      }
      limbs.push({ thigh, shin, shoe, arm, side: s });
    }
    S.scene.add(person);

    // 着地の埃の輪
    const dustMat = new THREE.MeshBasicMaterial({
      color: "#d8cfc0", transparent: true, opacity: 0, depthWrite: false, fog: false,
    });
    S.track(dustMat);
    const dust = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 10, 40), dustMat);
    dust.rotation.x = Math.PI / 2;
    dust.position.set(0.75, 0.2, 0);
    S.scene.add(dust);

    S.camera.fov = 38;
    S.camera.position.set(0.5, 2.4, 6.1);
    S.target.set(-0.2, 1.55, 0);

    const L1 = 0.78;
    const L2 = 0.78;
    const placeLimb = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      const dir = b.clone().sub(a).normalize();
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    };
    let hipHeight = 0;
    let kneeDeg = 0;
    let phaseLabel = "";
    return {
      update(t, on) {
        const local = ((t % LOOP) + LOOP) % LOOP;
        // 台の上(0–1.1)→落下(1.1–2.15)→着地・吸収(2.15–3.5)→立つ(3.5–4.7)→台へ戻る跳躍(4.7–6)
        let x = -2.15;
        let footY = 1.56;
        let crouch: number; // 0=直立, 1=深く沈む
        let airPose = 0;
        let armSwing: number;
        if (local < 1.1) {
          phaseLabel = "台の上(構え)";
          crouch = smoothstep(0.55, 1.1, local) * 0.45;
          armSwing = -crouch * 0.7;
        } else if (local < 2.15) {
          phaseLabel = "落下中";
          const u = (local - 1.1) / 1.05;
          x = lerp(-2.15, 0.75, ease.outQuad(u) * 0.35 + u * 0.65);
          footY = lerp(1.56, 0.14, u * u * (3 - 2 * u) * 0.25 + u * u * 0.75);
          if (u > 0.85) footY = lerp(footY, 0.14, (u - 0.85) / 0.15);
          crouch = 0.18 * (1 - u);
          airPose = Math.sin(u * Math.PI);
          armSwing = lerp(-0.3, 1.15, u);
        } else if (local < 3.5) {
          x = 0.75;
          footY = 0.14;
          const u = (local - 2.15) / 1.35;
          if (on) {
            phaseLabel = "沈み込んで吸収";
            // 深く沈んでからゆっくり戻る
            crouch = u < 0.42
              ? ease.outCubic(u / 0.42)
              : 1 - 0.72 * ease.inOutCubic((u - 0.42) / 0.58);
            armSwing = lerp(1.15, -0.55, smoothstep(0, 0.5, u));
          } else {
            phaseLabel = "硬く着地して跳ねる";
            crouch = 0.1 * Math.sin(clamp(u * 1.6) * Math.PI);
            // 跳ね返りで足が浮く
            footY = 0.14 + Math.sin(clamp(u * 1.35) * Math.PI) * 0.34;
            armSwing = 1.3 * Math.sin(u * Math.PI * 2.2) * (1 - u);
          }
        } else if (local < 4.7) {
          phaseLabel = "立ち上がる";
          x = 0.75;
          footY = 0.14;
          const u = (local - 3.5) / 1.2;
          crouch = (on ? 0.28 : 0.05) * (1 - ease.inOutCubic(u));
          armSwing = lerp(-0.4, 0, u);
        } else {
          phaseLabel = "台へ戻る";
          const u = (local - 4.7) / 1.3;
          x = lerp(0.75, -2.15, ease.inOutCubic(u));
          footY = lerp(0.14, 1.56, u) + Math.sin(u * Math.PI) * 0.85;
          crouch = Math.sin(u * Math.PI) * 0.35;
          airPose = Math.sin(u * Math.PI);
          armSwing = Math.sin(u * Math.PI) * 0.9;
        }

        const hipY = footY + lerp(1.52, 0.82, crouch);
        hipHeight = hipY - footY;
        kneeDeg = crouch * 118;
        const torsoPitch = crouch * 0.62 - airPose * 0.1;
        person.position.set(x, 0, 0);
        torso.position.set(Math.sin(torsoPitch) * 0.34, hipY + Math.cos(torsoPitch) * 0.42, 0);
        torso.rotation.z = -torsoPitch;
        head.position.set(Math.sin(torsoPitch) * 0.72, hipY + Math.cos(torsoPitch) * 0.88 + 0.12, 0);
        hair.position.copy(head.position).y += 0.035;
        for (const limb of limbs) {
          const s = limb.side;
          const hip = new THREE.Vector3(0, hipY, s * 0.17);
          const foot = new THREE.Vector3(
            crouch * 0.12 + (s > 0 ? 0.14 : -0.1) * (1 - crouch * 0.5),
            footY + 0.06,
            s * 0.2,
          );
          const d = clamp(hip.distanceTo(foot), 0.25, L1 + L2 - 0.02);
          const dir = foot.clone().sub(hip).normalize();
          const a1 = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
          const h = Math.sqrt(Math.max(0, L1 * L1 - a1 * a1));
          const perp = new THREE.Vector3(-dir.y, dir.x, 0).normalize();
          if (perp.x < 0) perp.multiplyScalar(-1);
          const knee = hip.clone().addScaledVector(dir, a1).addScaledVector(perp, h);
          placeLimb(limb.thigh, hip, knee);
          placeLimb(limb.shin, knee, foot);
          limb.shoe.position.set(foot.x + 0.08, footY + 0.055, foot.z);
          limb.shoe.rotation.z = airPose * -0.35;
          const shoulder = new THREE.Vector3(
            Math.sin(torsoPitch) * 0.58,
            hipY + Math.cos(torsoPitch) * 0.72,
            s * 0.36,
          );
          const handPos = shoulder.clone().add(new THREE.Vector3(
            Math.sin(armSwing) * 0.72,
            -Math.cos(armSwing) * 0.72,
            s * 0.06,
          ));
          placeLimb(limb.arm, shoulder, handPos);
        }
        // 埃: 着地直後に広がる
        const dustU = clamp((local - 2.15) / 0.85);
        const dustAmt = local >= 2.15 && local < 3.0 ? Math.sin(dustU * Math.PI) : 0;
        dustMat.opacity = dustAmt * (on ? 0.4 : 0.22);
        dust.scale.setScalar(0.6 + dustU * 1.7);
        dust.visible = dustAmt > 0.01;
      },
      hud(t, on) {
        return {
          tag: on ? "膝と腰で沈み込んで吸収する" : "脚を伸ばして硬く着地する",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `${phaseLabel} · 腰の高さ ${fmt.num(hipHeight)} · 膝の曲げ ${fmt.deg(kneeDeg)}`,
          ],
        };
      },
      select: [person],
    };
  },
};
export default demo;
