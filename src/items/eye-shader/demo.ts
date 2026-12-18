/* 目のシェーダー。台座に置いた眼球模型が視線を跳ばし、瞬きし、瞳孔が開閉する。
   比較の off は「平らに塗った目」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { mod } from "../../kit/math";
import { LOOP, createEyeShaderMaterial, skyDome } from "./three";
import type { Demo } from "../../demos/types";

const EYE_Y = 1.62;
const EYE_R = 1.02;

const demo: Demo = {
  id: "eye-shader",
  still: 1.9,
  setup(S) {
    const studio = S.studio({ keyAzimuth: -34, keyElevation: 42, env: 0.4, fogNear: 11, fogFar: 28, focus: new THREE.Vector3(0, EYE_Y, 0) });
    S.scene.add(S.track(skyDome("#8fa8bc", "#e9e4da")));
    S.scene.fog = new THREE.Fog("#ddd6c8", 11, 28);
    // 台座(木の円盤+真鍮の支柱)
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.38, 0.18, 48), S.mat.matte("#5c4230"));
    base.position.y = 0.09;
    base.castShadow = base.receiveShadow = true;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.035, 32), S.mat.metal("#b08d4e"));
    plate.position.set(0, 0.195, 0.78);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.62, 14), S.mat.metal("#a8843e"));
    rod.position.y = 0.48;
    rod.castShadow = true;
    const cupProfile = [[0.06, 0], [0.34, 0.04], [0.52, 0.16], [0.58, 0.30]].map(([r, y]) => new THREE.Vector2(r, y));
    const cup = new THREE.Mesh(new THREE.LatheGeometry(cupProfile, 36), S.mat.metal("#a8843e"));
    cup.position.y = 0.74;
    cup.castShadow = true;
    S.scene.add(base, plate, rod, cup);
    studio.contactShadow(1.55, 0.5);
    // 眼球(主役)
    const mat = studio.bind(S.track(createEyeShaderMaterial()));
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(EYE_R, 64, 48), mat);
    eye.position.y = EYE_Y;
    eye.castShadow = true;
    S.scene.add(eye);
    // まぶた(球面のキャップを上下に)
    const skinMat = S.track(new THREE.MeshStandardMaterial({ color: "#c99a7a", roughness: 0.72, side: THREE.DoubleSide }));
    const lidGeoTop = new THREE.SphereGeometry(EYE_R * 1.035, 48, 20, 0, Math.PI * 2, 0, 1.38);
    const lidTop = new THREE.Mesh(lidGeoTop, skinMat);
    lidTop.position.y = EYE_Y;
    lidTop.rotation.x = -0.44;
    const lidGeoBottom = new THREE.SphereGeometry(EYE_R * 1.03, 48, 14, 0, Math.PI * 2, Math.PI - 0.78, 0.78);
    const lidBottom = new THREE.Mesh(lidGeoBottom, skinMat);
    lidBottom.position.y = EYE_Y;
    lidBottom.rotation.x = 0.22;
    lidTop.castShadow = lidBottom.castShadow = true;
    S.scene.add(lidTop, lidBottom);
    // まつげ(上のまぶたの縁に沿う)
    const lashGeo = new THREE.ConeGeometry(0.012, 0.17, 5);
    lashGeo.translate(0, 0.085, 0);
    const lashes = new THREE.InstancedMesh(lashGeo, S.mat.matte("#241a14"), 34);
    S.track(lashes);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < 34; i++) {
      const a = -1.05 + (i / 33) * 2.1;
      const x = Math.sin(a) * EYE_R * 0.92;
      const y = EYE_Y + Math.cos(a * 0.72) * EYE_R * 0.44;
      const z = Math.cos(a * 0.8) * EYE_R * 0.90;
      e.set(-0.85 - Math.cos(a) * 0.25, 0, -a * 0.55);
      q.setFromEuler(e);
      const s = 1.05 + Math.cos(a) * 0.55;
      m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, s, 1));
      lashes.setMatrixAt(i, m4);
    }
    S.scene.add(lashes);
    // 眉
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, EYE_Y + 0.76, 0.66),
      new THREE.Vector3(-0.35, EYE_Y + 0.90, 0.82),
      new THREE.Vector3(0.25, EYE_Y + 0.92, 0.84),
      new THREE.Vector3(0.80, EYE_Y + 0.78, 0.62),
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 24, 0.055, 8), S.mat.matte("#3a2a1e"));
    brow.castShadow = true;
    S.scene.add(brow);
    S.camera.fov = 36;
    S.camera.position.set(1.15, 2.05, 5.1);
    S.target.set(0, EYE_Y - 0.05, 0);
    const gazeTargets = [
      new THREE.Vector3(0, 0.05, 1), new THREE.Vector3(0.55, 0.18, 1),
      new THREE.Vector3(-0.5, -0.12, 1), new THREE.Vector3(0.18, 0.42, 1),
      new THREE.Vector3(-0.3, 0.3, 1), new THREE.Vector3(0, 0.05, 1),
    ];
    const gaze = new THREE.Vector3(0, 0, 1);
    let pupilMm = 0;
    return {
      update(t, on) {
        u.uTime!.value = t;
        u.uOn!.value = on ? 1 : 0;
        // 視線の跳び(サッカード): 目標の間を短く滑らかに
        const seg = mod(t / LOOP, 1) * (gazeTargets.length - 1);
        const i0 = Math.min(gazeTargets.length - 2, Math.floor(seg));
        const f = seg - i0;
        const jump = Math.min(1, Math.max(0, (f - 0.72) / 0.2));
        const smooth = jump * jump * (3 - 2 * jump);
        gaze.copy(gazeTargets[i0]!).lerp(gazeTargets[i0 + 1]!, smooth).normalize();
        (mat.uniforms.uGaze as THREE.IUniform<THREE.Vector3>).value.copy(gaze);
        // 瞳孔: 明るさの周期で開閉
        const bright = 0.5 + 0.5 * Math.sin((t / LOOP) * Math.PI * 2);
        const pupilR = 0.27 - bright * 0.11;
        (mat.uniforms.uPupilR as THREE.IUniform<number>).value = pupilR;
        pupilMm = pupilR * 22;
        // 瞬き(1 ループに 2 回)
        const blinkPhase = mod(t / LOOP * 2 + 0.18, 1);
        const blink = blinkPhase < 0.07 ? Math.sin((blinkPhase / 0.07) * Math.PI) : 0;
        lidTop.rotation.x = -0.44 + blink * 0.95;
        lidBottom.rotation.x = 0.22 - blink * 0.30;
        lashes.position.y = -blink * 0.34;
        lashes.rotation.x = blink * 0.5;
      },
      hud(t, on) {
        return {
          tag: on ? "繊維のある虹彩と角膜の光" : "平らに塗った目",
          lines: [
            `t ${fmt.sec(mod(t, LOOP))} / ${LOOP}s · 瞳孔 約 ${fmt.num(pupilMm, 1)}mm`,
            on ? `dilation ${fmt.num(u.uDilation!.value)} · wetness ${fmt.num(u.uWetness!.value)}` : "反射なし・瞳孔固定",
          ],
        };
      },
      select: [eye],
      uniforms: [
        { key: "uDilation", label: "瞳孔の開き具合", min: 0.5, max: 1.9, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uDilation!.value = v) },
        { key: "uWetness", label: "角膜の反射の強さ", min: 0, max: 2, step: 0.05, value: 1.0, digits: 2, apply: (v) => (u.uWetness!.value = v) },
      ],
    };
  },
};
export default demo;
