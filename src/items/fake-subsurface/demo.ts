/* 疑似の透過光(薄い部分が光る)。背後の光を透かして、薄い楕円体の縁が暖色に光る。比較の off は「不透明な拡散」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createFakeSubsurfaceMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "fake-subsurface",
  still: 0,
  setup(S) {
    const studio = S.studio({ keyAzimuth: 30, keyElevation: 35, keyIntensity: 1.2, focus: new THREE.Vector3(0, 1.2, 0) });
    const ped = S.props.pedestal(0.8, 0.55, "coral");
    S.scene.add(ped, S.props.mark(1.25, "coral"));
    const top = ped.userData.top as number;

    const mat = studio.bind(createFakeSubsurfaceMaterial({ base: "#e8a184" }));
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 96, 72), mat);
    body.scale.set(1, 1.15, 0.55); // 薄い楕円体(耳や葉の模式)
    body.position.y = top + 0.78;
    S.scene.add(body);

    // 背後の光の位置を示す小さな発光球
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 18), S.mat.glow("amber", 3));
    lamp.position.set(-0.93, top + 1.37, -1.29); // 本体中心から uBackDir の向きに 1.7
    S.scene.add(lamp);

    const shadow = studio.contactShadow(0.7, 0.55);
    shadow.position.y = top + 0.004;

    S.camera.fov = 30;
    S.camera.position.set(1.6, 2.0, 4.4);
    S.target.set(0, top + 0.72, 0);

    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uOn!.value = on ? 1 : 0;
        const a = (t / 6) * TAU; // 6 秒で 1 周(ループの頭と尻で一致)
        body.rotation.y = Math.sin(a) * 0.55;
        body.rotation.x = Math.sin(a * 2) * 0.08;
      },
      hud(_t, on) {
        return {
          tag: on ? "光源の反対側へ抜ける光を足す" : "不透明な拡散",
          lines: [`透過の指数 ${fmt.num(u.uTransPower!.value, 0)} · 強さ ${fmt.num(u.uTransStrength!.value, 1)}`],
        };
      },
      select: [body],
      uniforms: [
        { key: "uTransPower", label: "透過の指数", min: 1, max: 12, step: 0.5, value: 4, digits: 1, apply: (v) => (u.uTransPower!.value = v) },
        { key: "uTransStrength", label: "透過の強さ", min: 0, max: 3, step: 0.1, value: 1.2, digits: 1, apply: (v) => (u.uTransStrength!.value = v) },
      ],
    };
  },
};
export default demo;
