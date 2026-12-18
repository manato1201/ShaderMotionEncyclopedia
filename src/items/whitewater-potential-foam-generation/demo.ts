/* 砕ける波頭の泡。波の頂上で水面が急に折れる場所だけに白い泡が湧き、
   斜面を流れ下りながら残る。off は泡がなく、つるりとした青い水面になる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, rng, smoothstep } from "../../kit/math";
import { createSprites } from "../../kit/sprites";
import { rockGeometry } from "../../kit/nature";
import { hash1 } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 4;
const SEG_X = 110;
const SEG_Z = 54;

/** 波の高さと「砕け具合」(頂上の急峻さ) */
function waveField(x: number, z: number, t: number): { h: number; crest: number } {
  const a = (t / LOOP) * TAU;
  // 岸へ進むうねり(ループで整数周期)
  const phase = x * 0.85 - a * 2 + Math.sin(z * 0.55 + a) * 0.35;
  const swell = Math.sin(phase);
  // 頂上を尖らせる
  const sharpened = Math.sign(swell) * Math.pow(Math.abs(swell), 0.62);
  const h = sharpened * 0.52 + Math.sin(x * 0.4 + z * 0.8 - a) * 0.13
    + Math.sin(z * 1.7 - a * 3 + x * 0.3) * 0.045;
  // 砕け具合: 高く、かつ進行方向の斜面が急な所
  const slope = Math.cos(phase) * 0.85;
  const crest = clamp((h - 0.34) * 2.4) * clamp(0.55 - slope * 0.75);
  return { h, crest };
}

const demo: Demo = {
  id: "whitewater-potential-foam-generation",
  still: 1.5,
  setup(S) {
    S.studio({
      floor: "none", keyAzimuth: -52, keyElevation: 38, keyIntensity: 2.5,
      rim: 0.7, env: 0.25, fogNear: 16, fogFar: 42,
      focus: new THREE.Vector3(0, 0.9, 0),
    });
    // 空と遠くの岬
    const skyC = document.createElement("canvas");
    skyC.width = 16;
    skyC.height = 256;
    const sg = skyC.getContext("2d")!;
    const grad = sg.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#6f9fd0");
    grad.addColorStop(0.75, "#cfe0ea");
    grad.addColorStop(1, "#f2e4c4");
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 16, 256);
    const skyTex = S.track(new THREE.CanvasTexture(skyC));
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, fog: false }),
    );
    sky.position.set(0, 5.2, -13);
    S.scene.add(sky);
    for (const [x, z, sx, sz, color] of [[-6.4, -8.5, 5.0, 2.4, "#4e6e5e"], [6.8, -9.2, 4.0, 2.0, "#5d7a68"]] as const) {
      const cape = new THREE.Mesh(rockGeometry(sx > 4.5 ? 12 : 17, 2), S.mat.matte(color));
      cape.scale.set(sx, 1.5, sz);
      cape.position.set(x, 0.1, z);
      S.scene.add(cape);
    }

    // 水面(頂点カラーで泡を描く)
    const seaGeo = new THREE.PlaneGeometry(15, 8.6, SEG_X, SEG_Z);
    seaGeo.rotateX(-Math.PI / 2);
    const pos = seaGeo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    seaGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const sea = new THREE.Mesh(
      seaGeo,
      S.track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.05 })),
    );
    sea.position.y = 0.55;
    sea.receiveShadow = true;
    S.scene.add(sea);
    const deepCol = new THREE.Color("#14506e");
    const shallowCol = new THREE.Color("#2e8aa8");
    const foamCol = new THREE.Color("#f4fafc");
    const tmpCol = new THREE.Color();

    // 岩(波がぶつかる)
    const rockMat = S.mat.matte("#4e565e");
    const rocks: THREE.Mesh[] = [];
    for (const [x, z, s] of [[-2.7, 0.9, 0.85], [2.45, -0.7, 1.05], [0.4, 1.9, 0.6], [-0.9, -2.2, 0.72]] as const) {
      const rock = new THREE.Mesh(rockGeometry(Math.round(s * 30), 2).scale(s * 1.08, s * 1.08, s * 1.08), rockMat);
      rock.position.set(x, 0.42, z);
      rock.scale.y = 0.78;
      rock.rotation.set(x, z * 2, 0.3);
      rock.castShadow = true;
      rock.receiveShadow = true;
      rocks.push(rock);
      S.scene.add(rock);
    }
    // 飛沫(岩と波頭から上がる): 細かい粒の集まり
    const sprayRand = rng(101);
    const sprays: { x: number; z: number; phase: number; h: number }[] = [];
    for (let i = 0; i < 46; i++) {
      const rock = rocks[i % rocks.length]!;
      sprays.push({
        x: rock.position.x + (sprayRand() - 0.5) * 1.1,
        z: rock.position.z + (sprayRand() - 0.5) * 1.1,
        phase: sprayRand(),
        h: 0.7 + sprayRand() * 0.9,
      });
    }
    const PER = 14;
    const spray = createSprites(46 * PER, "puff");
    S.track(spray);
    S.scene.add(spray);
    const white = new THREE.Color("#eef7fa");
    const at = new THREE.Vector3();
    // 浮きと小舟
    const buoy = new THREE.Group();
    const buoyBody = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.75, 18), S.mat.ceramic("#c9553e"));
    buoyBody.castShadow = true;
    const buoyBand = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.26, 0.18, 18), S.mat.ceramic("#f2ede2"));
    buoyBand.position.y = -0.08;
    const buoyLamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), S.mat.glow("#ffd166", 2.2));
    buoyLamp.position.y = 0.48;
    buoy.add(buoyBody, buoyBand, buoyLamp);
    buoy.position.set(3.6, 0.8, 1.6);
    S.scene.add(buoy);

    S.camera.fov = 38;
    S.camera.position.set(0.7, 3.1, 7.0);
    S.target.set(0, 0.85, -0.6);
    const baseCam = S.camera.position.clone();

    let foamRatio = 0;
    return {
      update(t, on) {
        let foamCount = 0;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const z = pos.getZ(i);
          const { h, crest } = waveField(x, z, t);
          pos.setY(i, h);
          // 泡: 砕け具合に、少し遅れて残る筋(位相をずらした第二の波)を混ぜる
          const trail = waveField(x + 0.55, z, t - LOOP / 14).crest * 0.55;
          // 泡はまだらに切れる
          const patch = 0.55 + 0.75 * Math.sin(x * 9.1 + Math.sin(pos.getZ(i) * 4.3) * 2) * Math.sin(pos.getZ(i) * 8.3 + Math.sin(x * 3.7) * 2);
          const foam = on ? clamp((crest * 1.25 + trail) * patch) : 0;
          if (foam > 0.42) foamCount++;
          tmpCol.copy(deepCol).lerp(shallowCol, clamp(0.5 + h * 0.85));
          tmpCol.lerp(foamCol, smoothstep(0.18, 0.72, foam));
          colors[i * 3] = tmpCol.r;
          colors[i * 3 + 1] = tmpCol.g;
          colors[i * 3 + 2] = tmpCol.b;
        }
        pos.needsUpdate = true;
        (seaGeo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
        seaGeo.computeVertexNormals();
        foamRatio = foamCount / pos.count;
        // 飛沫は波が岩に当たる周期で上がる
        let n = 0;
        for (let k = 0; k < sprays.length; k++) {
          const s = sprays[k]!;
          const u = ((t / (LOOP / 2) + s.phase) % 1 + 1) % 1;
          const burst = Math.sin(u * Math.PI);
          const base = waveField(s.x, s.z, t).h + 0.55;
          for (let j = 0; j < PER; j++) {
            const r1 = hash1(k * PER + j, 3), r2 = hash1(k * PER + j, 5), r3 = hash1(k * PER + j, 7);
            const spread = 0.12 + u * 0.7;
            at.set(s.x + u * 0.35 + (r1 - 0.5) * spread, base + burst * s.h * (0.35 + 0.75 * r2), s.z + (r3 - 0.5) * spread);
            spray.put(n++, at, 0.04 + 0.11 * r2 * (0.4 + u), white, (on ? 0.6 : 0.12) * burst, r1 * 6);
          }
        }
        spray.done();
        const buoyWave = waveField(buoy.position.x, buoy.position.z, t);
        buoy.position.y = 0.62 + buoyWave.h;
        buoy.rotation.z = Math.sin((t / LOOP) * TAU * 2) * 0.24;
        buoy.rotation.x = Math.cos((t / LOOP) * TAU * 2) * 0.16;
        const a = (t / LOOP) * TAU;
        S.camera.position.set(baseCam.x + Math.sin(a) * 0.45, baseCam.y + Math.sin(a * 2) * 0.1, baseCam.z);
      },
      hud(t, on) {
        return {
          tag: on ? "波頭の砕ける所に泡が湧く" : "泡のないつるりとした水面",
          lines: [
            `t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
            `泡に覆われた水面 ${fmt.pct(foamRatio)}`,
          ],
        };
      },
      select: [sea],
    };
  },
};
export default demo;
