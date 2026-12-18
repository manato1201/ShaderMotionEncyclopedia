/* 液体の塊(水滴・蝋・インクなど)を、球の距離関数を滑らかにつないで箱の中でレイマーチする。
   球を並べるのではなく 1 つのつながった面になる。深度を書くので、ほかの物と正しく前後する。
   球の位置は CPU が毎フレーム決める(時間だけで決まる値を渡すこと)。 */
import * as THREE from "three";

const MAX = 64;

export type LiquidOptions = {
  /** 薄い所の色 */
  color?: string;
  /** 厚い所の色 */
  deep?: string;
  /** つながりの滑らかさ(m) */
  blend?: number;
  /** 透け具合(0 = 不透明、1 = 水のように透ける) */
  clarity?: number;
  /** 照り返しの鋭さ */
  gloss?: number;
  /** 自分で光る量(溶けた金属や溶岩) */
  glow?: number;
  /** この高さより下は切る(床へ溶け込ませる) */
  floor?: number;
};

export type Liquid = THREE.Mesh<THREE.BoxGeometry, THREE.ShaderMaterial> & {
  /** i 番の球を置く。stretch は縦の伸び(1 = 球) */
  blob(i: number, x: number, y: number, z: number, r: number, stretch?: number): void;
  /** 使う球の数を決めて、箱を球の集まりに合わせる */
  done(count: number): void;
};

export function createLiquid(o: LiquidOptions = {}): Liquid {
  const blobs = Array.from({ length: MAX }, () => new THREE.Vector4(0, -100, 0, 0.001));
  const stretch = new Array<number>(MAX).fill(1);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.BackSide,
    uniforms: {
      uBlob: { value: blobs },
      uStretch: { value: stretch },
      uCount: { value: 0 },
      uMin: { value: new THREE.Vector3() },
      uMax: { value: new THREE.Vector3() },
      uColor: { value: new THREE.Color(o.color ?? "#9fd8ee") },
      uDeep: { value: new THREE.Color(o.deep ?? "#1b5f7a") },
      uBlend: { value: o.blend ?? 0.12 },
      uClarity: { value: o.clarity ?? 0.7 },
      uGloss: { value: o.gloss ?? 160 },
      uGlow: { value: o.glow ?? 0 },
      uFloor: { value: o.floor ?? -100 },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.75, 0.5).normalize() },
      uView: { value: new THREE.Matrix4() },
      uProj: { value: new THREE.Matrix4() },
    },
    vertexShader: /* glsl */ `
      uniform vec3 uMin, uMax;
      varying vec3 vPosW;
      void main() {
        vPosW = mix(uMin, uMax, position + 0.5);
        gl_Position = projectionMatrix * viewMatrix * vec4(vPosW, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      #define MAX ${MAX}
      uniform vec4 uBlob[MAX];
      uniform float uStretch[MAX];
      uniform int uCount;
      uniform vec3 uMin, uMax, uColor, uDeep, uLightDir;
      uniform float uBlend, uClarity, uGloss, uGlow, uFloor;
      uniform mat4 uProj, uView;
      varying vec3 vPosW;

      float sdf(vec3 p) {
        float d = 1e3;
        for (int i = 0; i < MAX; i++) {
          if (i >= uCount) break;
          vec3 q = p - uBlob[i].xyz;
          float s = uStretch[i];
          q.y /= s;
          float e = (length(q) - uBlob[i].w) * min(s, 1.0);
          float h = clamp(0.5 + 0.5 * (e - d) / uBlend, 0.0, 1.0);
          d = mix(e, d, h) - uBlend * h * (1.0 - h);
        }
        return max(d, uFloor - p.y);
      }
      vec3 normalAt(vec3 p) {
        const vec2 k = vec2(1.0, -1.0);
        const float e = 0.003;
        return normalize(k.xyy * sdf(p + k.xyy * e) + k.yyx * sdf(p + k.yyx * e) + k.yxy * sdf(p + k.yxy * e) + k.xxx * sdf(p + k.xxx * e));
      }
      vec3 env(vec3 r) {
        vec3 c = mix(vec3(0.03, 0.035, 0.04), vec3(0.22, 0.29, 0.38), smoothstep(-0.2, 0.9, r.y));
        c += vec3(1.5, 1.6, 1.7) * smoothstep(0.87, 0.96, dot(r, normalize(vec3(-0.45, 0.75, 0.5))));
        c += vec3(0.5, 0.65, 0.8) * exp(-pow((r.y - 0.15) * 6.0, 2.0)) * smoothstep(0.3, 0.95, abs(r.x));
        return c;
      }
      void main() {
        vec3 ro = cameraPosition;
        vec3 rd = normalize(vPosW - ro);
        vec3 t0 = (uMin - ro) / rd, t1 = (uMax - ro) / rd;
        float t = max(max(min(t0.x, t1.x), min(t0.y, t1.y)), max(min(t0.z, t1.z), 0.0));
        float far = min(min(max(t0.x, t1.x), max(t0.y, t1.y)), max(t0.z, t1.z));
        bool hit = false;
        for (int i = 0; i < 80; i++) {
          float d = sdf(ro + rd * t);
          if (d < 0.0012) { hit = true; break; }
          t += d * 0.9;
          if (t > far) break;
        }
        if (!hit) discard;
        vec3 p = ro + rd * t;
        vec3 n = normalAt(p);
        vec3 L = normalize(uLightDir);
        float ndv = clamp(dot(n, -rd), 0.0, 1.0);
        float ndl = dot(n, L) * 0.5 + 0.5;
        float fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
        vec3 inward = refract(rd, n, 0.75);
        float thick = 0.0, s = 0.015;
        for (int i = 0; i < 18; i++) {
          float d = sdf(p + inward * s);
          if (d > -0.002) break;
          s += max(-d * 0.9, 0.02);
          thick = s;
        }
        float depthT = clamp(thick * 1.4, 0.0, 1.0);
        vec3 body = mix(uColor, uDeep, smoothstep(0.0, 0.9, depthT)) * (0.35 + 0.8 * ndl);
        body += (env(inward) * uColor * 0.8 + uColor * pow(clamp(dot(inward, -L) * 0.5 + 0.5, 0.0, 1.0), 4.0) * 0.8) * (1.0 - depthT) * uClarity;
        vec3 col = mix(body, env(reflect(rd, n)), fres);
        float spec = pow(clamp(dot(reflect(-L, n), -rd), 0.0, 1.0), uGloss);
        col += vec3(1.3, 1.25, 1.2) * smoothstep(0.2, 0.55, spec);
        col += mix(uColor, vec3(1.0), 0.5) * pow(1.0 - ndv, 2.5) * 0.5 * uClarity;
        col += uColor * uGlow * (0.55 + 0.45 * ndv);
        float alpha = clamp(mix(1.0, mix(0.3, 1.0, pow(1.0 - ndv, 1.2)) + depthT * 0.35, uClarity) + fres + spec, 0.0, 1.0);
        vec4 clip = uProj * uView * vec4(p, 1.0);
        gl_FragDepth = clip.z / clip.w * 0.5 + 0.5;
        gl_FragColor = vec4(col, alpha);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat) as unknown as Liquid;
  mesh.frustumCulled = false;
  mesh.onBeforeRender = (_r, _s, camera) => {
    mat.uniforms.uProj!.value.copy(camera.projectionMatrix);
    mat.uniforms.uView!.value.copy(camera.matrixWorldInverse);
  };
  mesh.blob = (i, x, y, z, r, sy = 1) => {
    if (i >= MAX) return;
    blobs[i]!.set(x, y, z, r);
    stretch[i] = sy;
  };
  mesh.done = (count) => {
    const n = Math.min(count, MAX);
    mat.uniforms.uCount!.value = n;
    const lo = mat.uniforms.uMin!.value as THREE.Vector3, hi = mat.uniforms.uMax!.value as THREE.Vector3;
    lo.setScalar(1e3);
    hi.setScalar(-1e3);
    const pad = (o.blend ?? 0.12) + 0.05;
    for (let i = 0; i < n; i++) {
      const b = blobs[i]!, rx = b.w + pad, ry = b.w * Math.max(stretch[i]!, 1) + pad;
      lo.set(Math.min(lo.x, b.x - rx), Math.min(lo.y, b.y - ry), Math.min(lo.z, b.z - rx));
      hi.set(Math.max(hi.x, b.x + rx), Math.max(hi.y, b.y + ry), Math.max(hi.z, b.z + rx));
    }
  };
  return mesh;
}
