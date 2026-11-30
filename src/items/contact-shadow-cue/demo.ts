/* 接地の影で高さを読む。球と角丸の箱が半周期ずれて浮き沈みする。
   on は真下に柔らかい丸い影を置き、高さに応じて大きく・薄くする。off は影なし(キーライトの影も切ってある)。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import {
  contactShadowAt,
  createContactShadow,
  createShadowTexture,
  updateContactShadow,
  type ContactShadow,
} from "./three";
import type { Demo } from "../../demos/types";

const LOOP = 6;
const C: ContactShadow = { radius: 0.42, opacity: 0.9, maxHeight: 1.2, spread: 1.6, fade: 0.7 };
/** 0 → H → 0(位相 ph はループの割合) */
const heightAt = (t: number, ph: number) => C.maxHeight * (0.5 - 0.5 * Math.cos(TAU * (t / LOOP + ph)));

const demo: Demo = {
  id: "contact-shadow-cue",
  still: 1.0,
  setup(S) {
    S.studio({ keyAzimuth: -30, keyElevation: 55, focus: new THREE.Vector3(0, 0, 0), shadowExtent: 5 });

    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.36, 48, 32), S.mat.ceramic("bone"));
    const box = S.props.block(0.62, 0.62, 0.62, S.mat.ceramic("coral"));
    // 影の手がかりだけを比べるので、キーライトの影は落とさない
    for (const m of [ball, box]) {
      m.castShadow = false;
      m.receiveShadow = true;
    }
    S.scene.add(ball, box);
    const tex = S.track(createShadowTexture());
    const shBall = createContactShadow(tex);
    const shBox = createContactShadow(tex);
    S.scene.add(shBall, shBox);
    // 床に置いたままの目印(高さ 0 の基準)
    const base = S.props.block(0.3, 0.3, 0.3, S.mat.matte("graphite"));
    base.position.set(0, 0, -1.6);
    S.scene.add(base);

    const X_BALL = -0.95, X_BOX = 0.95;
    S.camera.fov = 34;
    S.camera.position.set(0.4, 1.55, 5.4);
    S.target.set(0, 0.75, 0);

    const place = (t: number, on: boolean) => {
      const hb = heightAt(t, 0), hx = heightAt(t, 0.5);
      ball.position.set(X_BALL, 0.36 + hb, 0);
      box.position.set(X_BOX, hx, 0);
      box.rotation.y = 0.5;
      updateContactShadow(shBall, C, X_BALL, 0, hb);
      updateContactShadow(shBox, C, X_BOX, 0, hx);
      shBall.visible = shBox.visible = on;
      return { hb, hx };
    };

    return {
      update(t, on) {
        place(t, on);
      },
      hud(t, on) {
        const hb = heightAt(t, 0), hx = heightAt(t, 0.5);
        const sb = contactShadowAt(C, hb), sx = contactShadowAt(C, hx);
        return {
          tag: on ? "接地の影(高さで大きさと濃さが変わる)" : "影なし(高さが読めない)",
          lines: [
            `球 H ${fmt.num(hb)} · 箱 H ${fmt.num(hx)}`,
            on
              ? `球の影 r ${fmt.num(C.radius * sb.scale)} α ${fmt.num(sb.opacity)} · 箱の影 r ${fmt.num(C.radius * sx.scale)} α ${fmt.num(sx.opacity)}`
              : "影 なし",
          ],
        };
      },
      select: [ball, box],
      backstage: { position: new THREE.Vector3(-5.5, 3.6, 4.5), target: new THREE.Vector3(0, 0.6, 0) },
    };
  },
};
export default demo;
