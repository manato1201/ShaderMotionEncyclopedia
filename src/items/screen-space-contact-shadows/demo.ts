/* 接触影。人物の足元・木箱の底・ボールの接点に細かい影が付いて、
   物が地面に置かれて見える。比較の off は「足元が浮いて見える」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase } from "../../kit/math";
import { CONTACT_LOOP, CONTACT_RANGE, contactShadowTexture } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "screen-space-contact-shadows",
  still: 1.5,
  setup(S) {
    S.studio({ keyAzimuth: -38, keyElevation: 46, keyIntensity: 2.5, env: 0.32, focus: new THREE.Vector3(0, 0.7, 0), shadowExtent: 6 });
    const shadowTex = S.track(contactShadowTexture());
    const shadowMats: THREE.MeshBasicMaterial[] = [];
    // 接点の影。光の反対側(右奥)へ少し伸ばす
    const addContact = (x: number, z: number, radius: number, stretch = 1.35) => {
      const mat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.85, depthWrite: false });
      shadowMats.push(mat);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = 0.6;
      m.scale.set(stretch, 1, 1);
      m.position.set(x + radius * 0.22, 0.006, z - radius * 0.1);
      m.renderOrder = 1;
      S.scene.add(m);
      return m;
    };

    // 人物(足元が主役)
    const figure = S.props.figure("bone");
    figure.position.set(-1.15, 0, 0.25);
    figure.rotation.y = 0.35;
    S.scene.add(figure);
    addContact(-1.26, 0.28, 0.3);
    addContact(-1.04, 0.22, 0.3);
    // 木箱の積み重ね
    const crate1 = S.props.block(0.95, 0.95, 0.95, S.mat.ceramic("#b98a5a"));
    crate1.position.set(0.55, 0, -0.35);
    crate1.rotation.y = 0.22;
    const crate2 = S.props.block(0.68, 0.68, 0.68, S.mat.ceramic("#a67c52"));
    crate2.position.set(0.62, 0.95, -0.38);
    crate2.rotation.y = -0.15;
    S.scene.add(crate1, crate2);
    addContact(0.55, -0.35, 0.72, 1.25);
    // ボール(跳ねて接点が変わる)
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.34, 40, 28), S.mat.ceramic("coral"));
    ball.castShadow = true;
    S.scene.add(ball);
    const ballShadow = addContact(1.75, 0.55, 0.42);
    // 壺
    const vaseProfile: [number, number][] = [[0.01, 0], [0.3, 0.02], [0.42, 0.35], [0.3, 0.78], [0.18, 0.95], [0.24, 1.08]];
    const vase = new THREE.Mesh(
      new THREE.LatheGeometry(vaseProfile.map(([r, y]) => new THREE.Vector2(r, y)), 40),
      S.mat.ceramic("teal"),
    );
    vase.position.set(-2.35, 0, -0.7);
    vase.castShadow = true;
    S.scene.add(vase);
    addContact(-2.35, -0.7, 0.45);

    S.camera.fov = 40;
    S.camera.position.set(0.4, 2.0, 5.6);
    S.target.set(-0.2, 0.75, 0);

    let ballHeight = 0;
    return {
      update(t, on) {
        const u = phase(t, CONTACT_LOOP);
        // ボールは小さく跳ね、接点の影は高さで薄く広がる
        ballHeight = Math.abs(Math.sin(u * Math.PI * 4)) * 0.55;
        ball.position.set(1.75, 0.34 + ballHeight, 0.55);
        for (const m of shadowMats) m.opacity = on ? 0.85 : 0;
        const ballMat = shadowMats[shadowMats.length - 2]!;
        if (on) ballMat.opacity = 0.85 - ballHeight * 0.75;
        ballShadow.scale.set(1.35 + ballHeight * 0.7, 1 + ballHeight * 0.5, 1);
        figure.rotation.y = 0.35 + Math.sin(u * Math.PI * 2) * 0.08;
      },
      hud(t, on) {
        return {
          tag: on ? "接点に細かい影が付く" : "足元が浮いて見える",
          lines: [
            `t ${fmt.sec(phase(t, CONTACT_LOOP) * CONTACT_LOOP)} / ${CONTACT_LOOP}s`,
            `range ${fmt.num(CONTACT_RANGE, 2)}m · ball ${fmt.num(ballHeight, 2)}m`,
          ],
        };
      },
      select: [figure, crate1],
    };
  },
};
export default demo;
