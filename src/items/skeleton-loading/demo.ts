/* スケルトンローディング。スマートフォンのカード画面で、読み込み中は内容の形をした灰色の骨組みに
   光の帯が流れ、終わると本物の内容に切り替わる。比較の off は「回る輪だけ」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, mod } from "../../kit/math";
import { LOOP, createSkeletonMaterial, skeletonState } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "skeleton-loading",
  still: 1.4,
  setup(S) {
    S.studio({ floor: "plain", keyAzimuth: -35, keyElevation: 46, focus: new THREE.Vector3(0, 1.4, 0) });
    // スマートフォン本体
    const phone = S.props.block(1.7, 3.1, 0.12, S.mat.matte("#1a1d22"));
    phone.position.set(0, 0.25, 0);
    phone.rotation.x = -0.06;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 2.92),
      new THREE.MeshStandardMaterial({ color: "#eef0f3", roughness: 0.35 }));
    screen.position.set(0, 1.80, 0.075);
    screen.rotation.x = -0.06;
    S.scene.add(phone, screen);
    const ui = new THREE.Group();
    ui.position.set(0, 1.80, 0.09);
    ui.rotation.x = -0.06;
    S.scene.add(ui);
    // スケルトンのバー(アバター・名前・画像・本文)
    const skelMat = createSkeletonMaterial();
    const bars: THREE.Mesh[] = [];
    const bar = (w: number, h: number, x: number, y: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), skelMat);
      m.position.set(x, y, 0);
      bars.push(m);
      ui.add(m);
      return m;
    };
    const avatarBar = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), skelMat);
    avatarBar.position.set(-0.48, 1.12, 0);
    bars.push(avatarBar);
    ui.add(avatarBar);
    bar(0.62, 0.13, 0.12, 1.20);
    bar(0.40, 0.10, 0.01, 1.00);
    bar(1.28, 0.78, 0, 0.38);
    bar(1.28, 0.13, 0, -0.22);
    bar(1.10, 0.13, -0.09, -0.44);
    bar(0.72, 0.13, -0.28, -0.66);
    bar(0.44, 0.16, -0.42, -0.98);
    // 本物の内容(写真・名前・本文・ボタン)
    const contentMats: THREE.MeshStandardMaterial[] = [];
    const contentMat = (color: string) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, transparent: true, opacity: 0 });
      contentMats.push(m);
      return m;
    };
    const content = new THREE.Group();
    const avatar = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), contentMat("#f2a65a"));
    avatar.position.set(-0.48, 1.12, 0.005);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.09, 24), contentMat("#ffe3c2"));
    face.position.set(-0.48, 1.14, 0.01);
    content.add(avatar, face);
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.78), contentMat("#4a90c4"));
    photo.position.set(0, 0.38, 0.005);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), contentMat("#ffd94d"));
    sun.position.set(0.38, 0.58, 0.01);
    const mountain = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.5, 3), contentMat("#2e6b4f"));
    mountain.position.set(-0.25, 0.22, 0.01);
    content.add(photo, sun, mountain);
    const textBar = (w: number, x: number, y: number, color = "#3a4149") => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.09), contentMat(color));
      m.position.set(x, y, 0.005);
      content.add(m);
    };
    textBar(0.62, 0.12, 1.20, "#22262c");
    textBar(0.40, 0.01, 1.00, "#8d99a8");
    textBar(1.28, 0, -0.22);
    textBar(1.10, -0.09, -0.44);
    textBar(0.72, -0.28, -0.66);
    const button = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.16), contentMat("#2e9e6b"));
    button.position.set(-0.42, -0.98, 0.005);
    content.add(button);
    ui.add(content);
    // 回る輪(off の表示)
    const spinner = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.035, 12, 40, Math.PI * 1.5),
      S.mat.plastic("#5a8fc4"));
    spinner.position.set(0, 0.1, 0.02);
    spinner.visible = false;
    ui.add(spinner);
    // 台と小物
    const stand = S.props.block(1.1, 0.08, 0.7, S.mat.matte("graphite"));
    stand.position.set(0, 0.16, 0.1);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.26, 24), S.mat.ceramic("#c45a4a"));
    cup.position.set(1.35, 0.13, 0.5);
    cup.castShadow = true;
    S.scene.add(stand, cup);
    S.camera.fov = 37;
    S.camera.position.set(1.3, 2.2, 5.0);
    S.target.set(0, 1.65, 0);
    return {
      update(t, on) {
        const s = skeletonState(t);
        const skelAlpha = on ? 1 - s.contentAlpha : 0;
        skelMat.uniforms.uTime!.value = t;
        skelMat.uniforms.uAlpha!.value = skelAlpha;
        for (const b of bars) b.visible = skelAlpha > 0.01;
        for (const m of contentMats) m.opacity = on ? s.contentAlpha : 0;
        content.visible = on && s.contentAlpha > 0.01;
        spinner.visible = !on;
        spinner.rotation.z = -(t / LOOP) * TAU * 3;
      },
      hud(t, on) {
        const s = skeletonState(t);
        return {
          tag: on ? "骨組みに光の帯が流れる" : "回る輪だけ",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · ${on ? s.mode : "読み込み中"}`,
            on ? `読み込み ${fmt.pct(s.progress)} · シマー ${fmt.pct(s.sweep)}` : "内容の形は分からない",
          ],
        };
      },
      select: [phone],
    };
  },
};
export default demo;
