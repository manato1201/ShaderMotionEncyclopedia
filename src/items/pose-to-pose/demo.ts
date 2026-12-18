
/* ポーズ・トゥ・ポーズ。キーポーズで止めて緩急をつける跳躍。off は等速補間。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { poseToPoseState } from "./three";
import type { Demo } from "../../demos/types";
import { limbGeometry, torsoGeometry } from "../../kit/body";
const demo: Demo = {
  id: "pose-to-pose", still: 2.7,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.0, 0) });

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

    const fig = makeFigure("bone"); fig.group.rotation.y = Math.PI / 3; S.scene.add(fig.group);
    // キーポーズの残像(しゃがみ・伸び上がり・着地・回復)を弧に沿って並べる
    const applyState = (who: ReturnType<typeof makeFigure>, t: number, on: boolean, x: number) => {
      const s = poseToPoseState(t, on);
      who.group.position.set(x, 0.12 + Math.max(0, s.y), 0);
      who.body.position.y = 0.86 + Math.min(0, s.y);
      who.body.scale.y = s.scaleY;
      who.pose({ lean: s.lean, armL: s.arm, armR: s.arm, elbowL: 15, elbowR: 15,
        legL: s.leg, legR: s.leg * 0.85, kneeL: s.knee, kneeR: s.knee * 0.9 });
    };
    const ghosts = ([[0.9, -1.65], [1.7, -0.85], [3.7, 0.85], [4.7, 1.65]] as const).map(([kt, x]) => {
      const g = makeFigure("teal");
      g.group.rotation.y = Math.PI / 3;
      g.group.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          const m = (mesh.material as THREE.MeshPhysicalMaterial).clone();
          m.transparent = true; m.opacity = 0.34; m.depthWrite = false;
          mesh.material = S.track(m);
          mesh.castShadow = false;
        }
      });
      applyState(g, kt, true, x);
      S.scene.add(g.group);
      return g;
    });
    void ghosts;
    const platform = S.props.block(4.6, 0.12, 1.5, S.mat.matte("graphite"));
    S.scene.add(platform);
    const mark = S.props.mark(0.55, "amber"); mark.position.y = 0.125; S.scene.add(mark);
    fig.group.position.y = 0.12;
    S.camera.fov = 37; S.camera.position.set(1.1, 1.95, 5.9); S.target.set(0, 1.05, 0);
    return {
      update(t, on) {
        applyState(fig, t, on, 0);
      },
      hud(t, on) {
        const s = poseToPoseState(t, on);
        return { tag: on ? "キーポーズで止めて緩急をつける" : "等速で補間して漂う",
          lines: [`ポーズ ${s.keyName} · 区間 ${fmt.pct(s.segU)}`, `体高 ${fmt.num(s.y)} · 縦の伸縮 ${fmt.num(s.scaleY)}`] };
      },
      select: [fig.group],
    };
  },
};
export default demo;
