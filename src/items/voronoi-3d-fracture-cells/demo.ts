/* ボロノイ破砕。石像に鉄球が当たり、種点ごとに切り分けられた破片へ
   割れて飛び散り、床に散らばる。比較の off は「割れない一つの塊」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, lerp, smoothstep } from "../../kit/math";
import { CHUNK_COUNT, VORONOI_LOOP, buildChunks } from "./three";
import type { Demo } from "../../demos/types";

const IMPACT_AT = 0.75;
const demo: Demo = {
  id: "voronoi-3d-fracture-cells",
  still: 1.65,
  setup(S) {
    S.studio({ focus: new THREE.Vector3(0, 1.2, 0), shadowExtent: 6 });
    const pedestal = S.props.pedestal(1.25, 0.24, "coral");
    S.scene.add(pedestal);

    const chunks = buildChunks();
    const chunkMats = [S.mat.ceramic("#b9b0a0"), S.mat.ceramic("#a89e8c"), S.mat.ceramic("#c6bdaa")];
    const meshes = chunks.map((c, i) => {
      // 不規則な多面体で破片らしくする
      const geo = new THREE.IcosahedronGeometry(0.5, 0);
      const m = new THREE.Mesh(geo, chunkMats[i % 3]);
      m.scale.set(c.size[0], c.size[1] * 1.15, c.size[2]);
      m.position.set(c.home[0], c.home[1] + 0.24, c.home[2]);
      m.rotation.set(i * 1.3, i * 2.1, i * 0.7);
      m.castShadow = true;
      m.receiveShadow = true;
      S.scene.add(m);
      return m;
    });
    // 石像の頭(割れる前は上に乗っている)
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 36, 26), S.mat.ceramic("#c6bdaa"));
    head.scale.set(0.88, 1.08, 0.95);
    head.castShadow = true;
    S.scene.add(head);

    // 鉄球(右上から飛んでくる)
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 36, 24), S.mat.metal("graphite"));
    ball.castShadow = true;
    S.scene.add(ball);
    // 衝撃の粉塵
    const dustMat = new THREE.PointsMaterial({ color: "#d8cfba", size: 0.05, transparent: true, opacity: 0, depthWrite: false });
    const dustCount = 160;
    const dustPos = new Float32Array(dustCount * 3);
    const dustVel: [number, number, number][] = [];
    for (let i = 0; i < dustCount; i++) {
      const a = (i / dustCount) * Math.PI * 2;
      dustVel.push([Math.cos(a) * (0.6 + (i % 7) * 0.22), Math.abs(Math.sin(a)) * 1.1, Math.sin(a) * 0.9 + 0.5]);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(dustGeo, dustMat);
    S.scene.add(dust);

    S.camera.fov = 40;
    S.camera.position.set(1.7, 2.1, 5.8);
    S.target.set(0, 1.2, 0);

    let flying = 0;
    return {
      update(t, on) {
        const lt = ((t % VORONOI_LOOP) + VORONOI_LOOP) % VORONOI_LOOP;
        const dt = lt - IMPACT_AT;
        const rebuild = smoothstep(3.35, 3.9, lt);
        // 鉄球の軌道
        if (lt < IMPACT_AT) {
          const k = lt / IMPACT_AT;
          ball.position.set(lerp(3.6, 0.95, k), lerp(3.3, 2.15, k * k), 0.35);
        } else {
          const u = clamp(dt / 1.4);
          ball.position.set(0.95 + u * 0.7, 2.15 - u * u * 1.85, 0.35 + u * 0.8);
        }
        ball.visible = rebuild < 0.6;
        flying = 0;
        chunks.forEach((c, i) => {
          const m = meshes[i]!;
          const home: [number, number, number] = [c.home[0], c.home[1] + 0.24, c.home[2]];
          if (!on || dt <= c.delay) {
            const shake = on && dt > 0 ? Math.sin(dt * 40 + i) * 0.008 * Math.exp(-dt * 3) : 0;
            m.position.set(home[0] + shake, home[1], home[2]);
            m.rotation.set(i * 1.3, i * 2.1, i * 0.7);
            return;
          }
          const u = dt - c.delay;
          const restY = c.size[1] * 0.42;
          const g = 7.2;
          const vy = c.vel[1];
          const tHit = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, home[1] - restY))) / g;
          const air = Math.min(u, tHit);
          const slide = Math.max(0, u - tHit);
          const friction = 1 - Math.exp(-slide * 3.2);
          const px = home[0] + c.vel[0] * air + c.vel[0] * 0.2 * friction;
          const pz = home[2] + c.vel[2] * air + c.vel[2] * 0.2 * friction;
          const py = u < tHit ? home[1] + vy * u - 0.5 * g * u * u : restY;
          if (u < tHit) flying++;
          m.position.set(
            lerp(px, home[0], rebuild),
            lerp(Math.max(restY, py), home[1], rebuild) + Math.sin(rebuild * Math.PI) * 0.3,
            lerp(pz, home[2], rebuild),
          );
          const settle = smoothstep(tHit, tHit + 0.3, u);
          m.rotation.set(
            i * 1.3 + c.spin[0] * air * (1 - settle * 0.8) * (1 - rebuild),
            i * 2.1 + c.spin[1] * air * (1 - settle * 0.8) * (1 - rebuild),
            i * 0.7 + c.spin[2] * air * (1 - settle * 0.8) * (1 - rebuild),
          );
        });
        // 頭も転がり落ちる
        if (on && dt > 0) {
          const u = clamp(dt / 1.5);
          head.position.set(lerp(0, 1.5, u), lerp(2.55, 0.36, u * u) + Math.sin(u * Math.PI) * 0.25, lerp(0, 1.1, u));
          head.rotation.z = -u * 4.2;
          head.position.y = lerp(head.position.y, 2.55, rebuild);
          head.position.x = lerp(head.position.x, 0, rebuild);
          head.position.z = lerp(head.position.z, 0, rebuild);
        } else {
          head.position.set(0, 2.55, 0);
          head.rotation.z = 0;
        }
        // 粉塵
        const dustU = on ? clamp(dt / 1.1) : 0;
        dustMat.opacity = on && dt > 0 ? 0.75 * (1 - dustU) : 0;
        for (let i = 0; i < dustCount; i++) {
          const v = dustVel[i]!;
          dustPos[i * 3] = 0.75 + v[0] * dustU * 1.4;
          dustPos[i * 3 + 1] = 2.05 + v[1] * dustU - dustU * dustU * 0.7;
          dustPos[i * 3 + 2] = 0.3 + v[2] * dustU * 1.4;
        }
        dustGeo.attributes.position!.needsUpdate = true;
      },
      hud(t, on) {
        const lt = ((t % VORONOI_LOOP) + VORONOI_LOOP) % VORONOI_LOOP;
        return {
          tag: on ? "種点ごとの破片へ割れる" : "割れない一つの塊",
          lines: [
            `t ${fmt.sec(lt)} / ${VORONOI_LOOP}s`,
            `chunks ${CHUNK_COUNT} · flying ${flying}`,
          ],
        };
      },
      select: meshes.slice(0, 6),
    };
  },
};
export default demo;
