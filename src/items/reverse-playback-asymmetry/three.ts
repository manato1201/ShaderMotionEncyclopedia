/* 逆再生で滝が逆流する(Three.js)
   岩壁から落ちる滝の実景。off は水が下へ落ちて滝壺で泡立つ通常再生。
   on は時間を反転した逆再生で、水しぶきが滝壺から集まり、水の筋が岩壁を
   登っていく。落下と拡散という不可逆な動きが逆転して見えるのが要点。 */
import * as THREE from "three";

export const LOOP = 8;

export type ReverseWaterfall = {
  group: THREE.Group;
  material: THREE.ShaderMaterial;
  state: { rate: number };
  update(t: number, on: boolean): void;
};

function waterMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDir: { value: 1 }, // 1=落下, -1=逆流
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uDir;
      varying vec2 vUv;
      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
                   mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
      }
      void main() {
        // 水の筋: 横に細かく、縦に伸びたノイズが流れ方向へスクロールする
        float flow = uTime * 0.85 * uDir;
        float streaks = noise(vec2(vUv.x * 46.0, vUv.y * 3.2 + flow * 2.6));
        streaks = 0.55 * streaks + 0.45 * noise(vec2(vUv.x * 110.0, vUv.y * 6.0 + flow * 4.2));
        float body = smoothstep(0.28, 0.72, streaks);
        // 両端は岩に隠れて薄れる
        float sideFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
        vec3 col = mix(vec3(0.45, 0.68, 0.82), vec3(0.96, 0.99, 1.0), body);
        float alpha = (0.35 + 0.6 * body) * sideFade;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export function createReverseWaterfall(): ReverseWaterfall {
  const group = new THREE.Group();
  const material = waterMaterial();
  const state = { rate: 1 };

  // 岩壁(大小の岩を積んだ崖)
  const rockMat = new THREE.MeshStandardMaterial({ color: "#4c4a48", roughness: 1 });
  const rockMat2 = new THREE.MeshStandardMaterial({ color: "#5d5a55", roughness: 1 });
  const rocks: [number, number, number, number, number][] = [
    [-1.9, 1.5, -1.15, 1.25, 1.7], [1.9, 1.45, -1.15, 1.3, 1.65],
    [-1.15, 2.75, -1.25, 1.0, 0.95], [1.15, 2.8, -1.25, 1.05, 0.9],
    [0, 3.25, -1.35, 1.5, 0.7], [-2.6, 0.6, -0.9, 0.95, 0.85],
    [2.65, 0.55, -0.9, 1.0, 0.8], [-1.05, 0.35, -0.75, 0.62, 0.5],
    [1.1, 0.32, -0.7, 0.58, 0.46],
  ];
  rocks.forEach(([x, y, z, sx, sy], i) => {
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), i % 2 ? rockMat : rockMat2);
    rock.position.set(x, y, z);
    rock.scale.set(sx, sy, 0.85);
    rock.rotation.set(i * 0.7, i * 1.3, i * 0.4);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  });
  // 崖の上の緑
  const moss = new THREE.Mesh(
    new THREE.SphereGeometry(1, 36, 20),
    new THREE.MeshStandardMaterial({ color: "#3f6b45", roughness: 1 }),
  );
  moss.scale.set(2.9, 0.42, 1.0);
  moss.position.set(0, 3.62, -1.3);
  group.add(moss);

  // 滝の水の幕(2 枚重ねて奥行きを出す)
  const sheetGeo = new THREE.PlaneGeometry(1.55, 2.95, 1, 24);
  const sheet = new THREE.Mesh(sheetGeo, material);
  sheet.position.set(0, 1.72, -0.62);
  group.add(sheet);
  const sheet2 = new THREE.Mesh(sheetGeo, material);
  sheet2.position.set(0, 1.72, -0.78);
  sheet2.scale.x = 0.82;
  group.add(sheet2);

  // 滝壺と泡
  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(1.85, 48),
    new THREE.MeshStandardMaterial({ color: "#1d4a5e", roughness: 0.22 }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, 0.04, 0.25);
  pool.receiveShadow = true;
  group.add(pool);
  const foamMat = new THREE.MeshStandardMaterial({
    color: "#eef6f8", roughness: 0.9, transparent: true, opacity: 0.85,
  });
  const foams: { mesh: THREE.Mesh; phase: number; r: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const foam = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), foamMat);
    foam.scale.y = 0.4;
    foam.position.set(Math.cos(a) * 0.72, 0.07, -0.35 + Math.sin(a) * 0.4);
    group.add(foam);
    foams.push({ mesh: foam, phase: i * 0.9, r: 0.72 });
  }

  // 水しぶきの粒(落下時は壺から散り、逆再生では壺へ集まって登る)
  const DROP_N = 130;
  const dropGeo = new THREE.BufferGeometry();
  const dropPos = new Float32Array(DROP_N * 3);
  dropGeo.setAttribute("position", new THREE.BufferAttribute(dropPos, 3));
  const drops = new THREE.Points(
    dropGeo,
    new THREE.PointsMaterial({
      color: "#dff2fa", size: 0.075, transparent: true, opacity: 0.9, depthWrite: false,
    }),
  );
  group.add(drops);
  // 水滴の軌跡(進む向きの後ろへ伸びる細い線)。静止画でも落下/上昇の向きが読める
  const TRAIL_N = 44;
  const trailGeo = new THREE.BufferGeometry();
  const trailPos = new Float32Array(TRAIL_N * 6);
  trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
  const trails = new THREE.LineSegments(
    trailGeo,
    new THREE.LineBasicMaterial({ color: "#bfe8fa", transparent: true, opacity: 0.65 }),
  );
  group.add(trails);
  const seeds = Array.from({ length: DROP_N }, (_, i) => ({
    x: Math.sin(i * 12.9898) * 0.72,
    speed: 0.75 + ((i * 37) % 10) / 22,
    off: (i * 0.618) % 1,
    drift: Math.cos(i * 7.13) * 0.16,
  }));

  return {
    group,
    material,
    state,
    update(t, on) {
      const dir = on ? -1 : 1;
      state.rate = dir;
      material.uniforms.uDir!.value = dir;
      material.uniforms.uTime!.value = t;
      // 粒の落下/上昇。位相はループで整数周期にして頭と尻を一致させる
      for (let i = 0; i < DROP_N; i++) {
        const s = seeds[i]!;
        const cycles = Math.round(s.speed * LOOP / 2.4);
        let u = (s.off + (t / LOOP) * cycles * dir) % 1;
        if (u < 0) u += 1;
        const y = 3.15 - u * 2.95;
        dropPos[i * 3] = s.x + s.drift * u;
        dropPos[i * 3 + 1] = y;
        dropPos[i * 3 + 2] = -0.55 + Math.sin(i * 3.7) * 0.1;
      }
      dropGeo.attributes.position!.needsUpdate = true;
      for (let i = 0; i < TRAIL_N; i++) {
        const x = dropPos[i * 3]!, y = dropPos[i * 3 + 1]!, z = dropPos[i * 3 + 2]!;
        trailPos[i * 6] = x; trailPos[i * 6 + 1] = y; trailPos[i * 6 + 2] = z;
        // 軌跡は運動の後ろ側: 落下時は上、逆流(上昇)時は下へ伸びる
        trailPos[i * 6 + 3] = x; trailPos[i * 6 + 4] = y + dir * 0.46; trailPos[i * 6 + 5] = z;
      }
      trailGeo.attributes.position!.needsUpdate = true;
      // 泡: 落下時は膨らんで広がり、逆再生では縮んで集まる
      const ph = ((t / LOOP) % 1 + 1) % 1;
      foams.forEach((f, i) => {
        const pulse = 0.5 + 0.5 * Math.sin(ph * Math.PI * 8 * dir + f.phase);
        const rr = f.r * (0.82 + pulse * 0.3);
        const a = (i / foams.length) * Math.PI * 2;
        f.mesh.position.x = Math.cos(a) * rr;
        f.mesh.position.z = -0.35 + Math.sin(a) * rr * 0.55;
        f.mesh.scale.setScalar(0.75 + pulse * 0.55);
        f.mesh.scale.y = 0.4;
      });
    },
  };
}
