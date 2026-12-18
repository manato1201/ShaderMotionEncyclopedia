/* 三分割構図。灯台を画面の左 1/3 の交点に置き、地平線を下 1/3 に合わせると、
   空と海の広がりの中に主役が立つ。off は主役も地平線も画面中央で窮屈になる。
   場面は 1 枚の海景の絵で、切り取り方(カメラの位置)だけを変える。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { SEASCAPE, paintGull, paintLighthouse, paintSailboat } from "../../kit/layers";
import { pictureTexture } from "../../kit/scenery";
import type { Demo } from "../../demos/types";

export const LOOP = 4;

const FOV = 40;
const DIST = 5;
/* 灯りの高さ。ビューアはカメラを床より下へ置かないので、場面ごと持ち上げる */
const LIFT = 3.4;

const demo: Demo = {
  id: "rule-of-thirds-intersection",
  still: 1.2,
  setup(S) {
    S.studio({ floor: "none", env: 0.2, focus: new THREE.Vector3(0, LIFT - 0.6, 0) });
    const stage = new THREE.Group();
    stage.position.y = LIFT;
    S.scene.add(stage);
    const width = SEASCAPE.right - SEASCAPE.left;
    const height = SEASCAPE.top - SEASCAPE.bottom;
    // 海面だけを横に揺らす
    const material = S.track(new THREE.ShaderMaterial({
      uniforms: { uMap: { value: S.track(pictureTexture(paintLighthouse(), false)) }, uPhase: { value: 0 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform float uPhase;
        varying vec2 vUv;
        void main() {
          vec2 uv = vUv;
          float depth = ${((SEASCAPE.horizon - SEASCAPE.bottom) / height).toFixed(4)} - vUv.y;
          float land = smoothstep(0.55, 0.66, vUv.x + depth * 0.2);
          float wave = sin(depth * 240.0 - uPhase * 2.0 + vUv.x * 17.0) * 0.6 + sin(depth * 97.0 + uPhase * 3.0 - vUv.x * 41.0) * 0.4;
          uv.x += wave * 0.0022 * step(0.004, depth) * land * min(1.0, depth * 9.0);
          gl_FragColor = vec4(pow(texture2D(uMap, uv).rgb, vec3(2.2)), 1.0);
        }
      `,
    }));
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    plate.position.set((SEASCAPE.left + SEASCAPE.right) / 2, (SEASCAPE.top + SEASCAPE.bottom) / 2, 0);
    stage.add(plate);

    const sprite = (map: THREE.CanvasTexture, w: number, h: number, z: number) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: S.track(map), transparent: true, depthWrite: false, fog: false }),
      );
      m.position.z = z;
      stage.add(m);
      return m;
    };
    const boat = sprite(pictureTexture(paintSailboat()), 0.46, 0.46, 0.02);
    const gullMap = pictureTexture(paintGull());
    const gulls = [0, 1, 2, 3].map((i) => sprite(gullMap, 0.2 - i * 0.022, 0.1 - i * 0.011, 0.03));
    // 灯りの光の筋
    const beamMat = S.track(new THREE.MeshBasicMaterial({
      color: "#ffdf90", transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    }));
    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute("position", new THREE.Float32BufferAttribute([0.1, 0, 0, 4.2, 0.34, 0, 4.2, -0.34, 0], 3));
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.z = 0.04;
    stage.add(beam);
    // 三分割の格子。構図の切り取り枠に合わせて置く
    const lineMat = S.track(new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.45, depthWrite: false, fog: false }));
    const lineGeo = new THREE.PlaneGeometry(1, 1);
    const grid = [0, 1, 2, 3].map(() => {
      const m = new THREE.Mesh(lineGeo, lineMat);
      m.position.z = 0.05;
      stage.add(m);
      return m;
    });

    const frameH = 2 * DIST * Math.tan((FOV * Math.PI) / 360);
    S.camera.fov = FOV;
    S.camera.position.set(0.97, LIFT - frameH / 6, DIST);
    S.target.set(0.97, LIFT - frameH / 6, 0);

    let screenX = 0;
    let screenY = 0;
    return {
      update(t, on) {
        const a = (t / LOOP) * TAU;
        const aspect = S.camera.aspect;
        const frameW = frameH * aspect;
        // on: 灯りが左 1/3・上 1/3、地平線が下 1/3。off: 灯台も地平線もほぼ中央
        const cx = on ? frameW / 6 : 0;
        const cy = on ? -frameH / 6 : SEASCAPE.horizon + 0.22;
        const sway = Math.sin(a) * 0.03;
        S.camera.position.set(cx + sway, LIFT + cy, DIST);
        S.target.set(cx + sway, LIFT + cy, 0);
        material.uniforms.uPhase!.value = a;
        boat.position.set(2.35 + Math.sin(a) * 0.12, SEASCAPE.horizon - 0.06 + Math.sin(a * 2 + 1) * 0.015, 0.02);
        boat.rotation.z = Math.sin(a * 2) * 0.04;
        for (let i = 0; i < gulls.length; i++) {
          const g = gulls[i]!;
          g.position.set(0.9 + i * 0.42 + Math.sin(a + i * 1.7) * 0.2, 0.34 - i * 0.14 + Math.sin(a * 2 + i) * 0.04, 0.03);
          g.scale.y = 0.55 + 0.45 * Math.sin(a * 6 + i * 2);
        }
        beam.rotation.z = -0.02 + Math.sin(a) * 0.09;
        grid.forEach((line, i) => {
          const s = i % 2 ? 1 : -1;
          line.visible = on;
          if (i < 2) {
            line.position.set(cx + (s * frameW) / 6 + sway, cy, 0.05);
            line.scale.set(0.008, frameH, 1);
          } else {
            line.position.set(cx + sway, cy + (s * frameH) / 6, 0.05);
            line.scale.set(frameW, 0.008, 1);
          }
        });
        // 灯りの画面位置を実測する
        const probe = S.camera.clone();
        probe.position.set(cx + sway, LIFT + cy, DIST);
        probe.lookAt(S.target);
        probe.updateMatrixWorld();
        const v = new THREE.Vector3(0, LIFT, 0).project(probe);
        screenX = (v.x * 0.5 + 0.5) * 100;
        screenY = (1 - (v.y * 0.5 + 0.5)) * 100;
      },
      hud(t, on) {
        return {
          tag: on ? "灯台を三分割の交点に置く" : "主役も地平線も画面中央",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `灯台の灯りの画面位置 横 ${fmt.num(screenX, 0)}% · 縦 ${fmt.num(screenY, 0)}%`,
          ],
        };
      },
      select: [plate],
    };
  },
};
export default demo;
