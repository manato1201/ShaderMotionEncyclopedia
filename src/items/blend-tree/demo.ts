
/* ブレンドツリー。速度で待機・歩き・走りを混ぜる。off は境目で跳ぶ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { blendState } from "./three";
import type { Demo } from "../../demos/types";
import { limbGeometry, torsoGeometry } from "../../kit/body";
const demo: Demo = {
  id: "blend-tree", still: 3.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 0.9, 0) });

    const makeFigure = (color: string, ghostOpacity = 0) => {
      const g = new THREE.Group();
      const body = new THREE.Group(); body.position.y = 0.86; g.add(body);
      const ghostMat = ghostOpacity > 0
        ? S.track(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: ghostOpacity, depthWrite: false }))
        : null;
      const m = ghostMat ?? S.mat.ceramic(color); const jm = ghostMat ?? S.mat.ceramic("stone");
      const hips = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 18), jm);
      hips.scale.set(1.2, 0.7, 0.9); body.add(hips);
      const torso = new THREE.Mesh(torsoGeometry(0.17, 0.34), m);
      torso.scale.set(1.15, 1, 0.78); torso.position.y = 0.3; torso.castShadow = true; body.add(torso);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 32, 22), m);
      head.scale.set(0.92, 1.12, 1); head.position.y = 0.76; head.castShadow = true; body.add(head);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), ghostMat ?? S.mat.glow("teal", 1.4));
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

    const fig = makeFigure("bone"); fig.group.rotation.y = Math.PI / 2.4; fig.group.scale.setScalar(1.12); S.scene.add(fig.group);
    // 残像列: 少し前の時刻の姿勢を後ろに並べ、歩き→走りの移り変わりを1枚でも読めるようにする
    const ghosts = [makeFigure("#3fd8c7", 0.32), makeFigure("#9a8cff", 0.18)];
    ghosts.forEach((g, i) => {
      g.group.rotation.y = Math.PI / 2.4;
      g.group.scale.setScalar(1.12);
      g.group.position.set(-0.72 * (i + 1), 0, -0.34 * (i + 1));
      g.group.traverse((o) => { o.castShadow = false; });
      S.scene.add(g.group);
    });
    const stripes: THREE.Mesh[] = [];
    for (let i = 0; i < 11; i++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.015, 1.4), S.mat.matte(i % 2 ? "graphite" : "stone"));
      st.position.y = 0.01; S.scene.add(st); stripes.push(st);
    }
    const mark = S.props.mark(0.7, "teal"); S.scene.add(mark);
    S.camera.fov = 37; S.camera.position.set(2.35, 1.8, 4.35); S.target.set(-0.35, 0.95, 0);
    return {
      update(t, on) {
        const applyPose = (f: typeof fig, tt: number) => {
          const s = blendState(tt, on);
          f.group.position.y = s.bob;
          f.pose({ lean: s.lean, armL: -s.arm, armR: s.arm, elbowL: 25 + s.speed * 6, elbowR: 25 + s.speed * 6,
            legL: s.leg, legR: -s.leg, kneeL: Math.max(0, -s.leg) * 0.9 + s.speed * 3, kneeR: Math.max(0, s.leg) * 0.9 + s.speed * 3 });
          return s;
        };
        const s = applyPose(fig, t);
        ghosts.forEach((g, i) => applyPose(g, t - 0.42 * (i + 1)));
        const flow = s.dist % 0.8;
        stripes.forEach((st, i) => { st.position.x = -4 + i * 0.8 - flow; });
      },
      hud(t, on) {
        const s = blendState(t, on);
        return { tag: on ? "速度で重みを混ぜて滑らかに移る" : "速度の境目で動作が跳ぶ",
          lines: [`速度 ${fmt.num(s.speed, 1)} m/s · ${s.stateName}`,
            on ? `重み 待機${fmt.pct(s.wIdle)} 歩き${fmt.pct(s.wWalk)} 走り${fmt.pct(s.wRun)}` : `歩幅 ${fmt.num(Math.abs(s.leg), 0)}° · 離散切替`] };
      },
      select: [fig.group],
    };
  },
};
export default demo;
