
/* 乗り越え。障害物を手で支えてよじ登る。off は手を使わない跳躍。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { mantleState } from "./three";
import type { Demo } from "../../demos/types";
import { limbGeometry, torsoGeometry } from "../../kit/body";
const demo: Demo = {
  id: "mantling", still: 2.2,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 0.9, 0) });

    const makeFigure = (color: string) => {
      const g = new THREE.Group();
      const body = new THREE.Group(); body.position.y = 0.86; g.add(body);
      const m = S.mat.ceramic(color); const jm = S.mat.ceramic("stone");
      const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 18), jm);
      hips.scale.set(1.2, 0.7, 0.9); body.add(hips);
      const torso = new THREE.Mesh(torsoGeometry(0.17, 0.34), m);
      torso.scale.set(1.15, 1, 0.78); torso.position.y = 0.3; torso.castShadow = true; body.add(torso);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 22), m);
      head.scale.set(0.92, 1.12, 1); head.position.y = 0.76; head.castShadow = true; body.add(head);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), S.mat.glow("teal", 1.4));
      cap.position.y = 0.78; body.add(cap);
      const limb = (x: number, y: number, r: number, len1: number, len2: number) => {
        const pivot = new THREE.Group(); pivot.position.set(x, y, 0); body.add(pivot);
        const upper = new THREE.Mesh(limbGeometry(r, len1), m);
        upper.position.y = -(len1 / 2 + r * 0.4); upper.castShadow = true; pivot.add(upper);
        const joint = new THREE.Group(); joint.position.y = -(len1 + r * 0.8); pivot.add(joint);
        const lower = new THREE.Mesh(limbGeometry(r * 0.85, len2, r > 0.07 ? "z" : null), m);
        lower.position.y = -(len2 / 2 + r * 0.3); lower.castShadow = true; joint.add(lower);
        return { pivot, joint };
      };
      const armL = limb(-0.3, 0.48, 0.055, 0.26, 0.24);
      const armR = limb(0.3, 0.48, 0.055, 0.26, 0.24);
      const legL = limb(-0.11, -0.02, 0.075, 0.36, 0.34);
      const legR = limb(0.11, -0.02, 0.075, 0.36, 0.34);
      const D = THREE.MathUtils.degToRad;
      // 角度は「前へ振る向きを正」とする(肘・膝は後ろへ曲がる向きを正)
      const pose = (p: { lean?: number; armL?: number; armR?: number; elbowL?: number; elbowR?: number; legL?: number; legR?: number; kneeL?: number; kneeR?: number }) => {
        body.rotation.x = D(p.lean ?? 0);
        armL.pivot.rotation.x = -D(p.armL ?? 0); armR.pivot.rotation.x = -D(p.armR ?? 0);
        armL.joint.rotation.x = -D(p.elbowL ?? 0); armR.joint.rotation.x = -D(p.elbowR ?? 0);
        legL.pivot.rotation.x = -D(p.legL ?? 0); legR.pivot.rotation.x = -D(p.legR ?? 0);
        legL.joint.rotation.x = D(p.kneeL ?? 0); legR.joint.rotation.x = D(p.kneeR ?? 0);
      };
      return { group: g, body, pose };
    };

    const fig = makeFigure("bone"); S.scene.add(fig.group);
    const crate = S.props.block(0.75, 1.05, 1.7, S.mat.ceramic("amber"));
    S.scene.add(crate);
    const crateTop = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 1.8), S.mat.matte("graphite"));
    crateTop.position.y = 1.08; crateTop.castShadow = true; S.scene.add(crateTop);
    for (const x of [-1.7, 1.7]) {
      const mark = S.props.mark(0.45, "teal"); mark.position.x = x; S.scene.add(mark);
    }
    S.camera.fov = 37; S.camera.position.set(2.9, 2.1, 4.8); S.target.set(0, 0.9, 0);
    return {
      update(t, on) {
        const s = mantleState(t, on);
        fig.group.position.set(s.dir * s.x, s.y, 0);
        fig.group.rotation.y = s.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        fig.pose({ lean: s.lean, armL: s.arm, armR: s.arm, elbowL: s.elbow, elbowR: s.elbow,
          legL: s.legL, legR: s.legR, kneeL: s.kneeL, kneeR: s.kneeR });
      },
      hud(t, on) {
        const s = mantleState(t, on);
        return { tag: on ? "手をついてよじ登って越える" : "手を使わず高く跳んで越える",
          lines: [`段階 ${s.phase} · 体高 +${fmt.num(s.y)}`, `位置 x ${fmt.num(s.dir * s.x)} · 障害物 1.05`] };
      },
      select: [fig.group],
    };
  },
};
export default demo;
