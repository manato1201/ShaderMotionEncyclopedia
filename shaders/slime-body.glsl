// スライム(GLSL)
// 箱の中をレイマーチする。球と楕円体の距離関数を滑らかに結合し、潰れ・跳ね・小滴の出入りを時間で動かす。
// 表面はフレネルと映り込み、内側は厚みで色を深くして気泡を浮かべる。off は同じ形を透けない単色で描く。
// Three.js の ShaderMaterial 用。箱は原点中心・一辺 2.8、拡大は一様(回転なし)を前提にする。
// 時間の係数はループ 4s の整数周期にそろえ、頭と尻で絵が一致する。

//== vertex ==
varying vec3 vObj;
varying vec3 vCamObj;

void main() {
  vObj = position;
  float scale = length(modelMatrix[0].xyz);
  vCamObj = (cameraPosition - modelMatrix[3].xyz) / scale;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}

//== fragment ==
uniform float uTime;
uniform float uLoop;
uniform float uOn;      // 比較用: 1 = 効果あり / 0 = なし
uniform float uAmount;  // 柔らかさ
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uLightDir;
uniform vec3 uLightColor;
uniform vec3 uFogColor;
uniform float uFogNear;
uniform float uFogFar;
uniform mat4 projectionMatrix;
uniform mat4 modelMatrix;
varying vec3 vObj;
varying vec3 vCamObj;

// 滑らかな和: 近い形どうしをなだらかにつなぐ
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// 楕円体までの距離(近似)
float sdEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 0.0001);
}

// 体: 本体・床に広がる裾・遅れて揺れる頭頂・出入りする小滴
float slimeSdf(vec3 p, float u, float squash, float hop) {
  float widen = 1.0 + squash * 0.55;
  vec3 q = (p - vec3(0.0, hop, 0.0)) / vec3(widen, 1.0 - squash, widen);
  float a = u * 6.2831853;
  float d = sdEllipsoid(q - vec3(0.0, -0.04, 0.0), vec3(0.76, 0.66, 0.74));
  d = smin(d, length(q - vec3(0.05 * sin(a * 2.0), 0.5 + 0.09 * sin(a * 4.0 - 1.2), -0.04)) - 0.3, 0.3);
  d = smin(d, sdEllipsoid(p - vec3(0.0, -0.55, 0.0), vec3(0.9 + squash * 0.45, 0.13, 0.86 + squash * 0.45)), 0.24);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float ang = fi * 2.3 + a * (fi == 1.0 ? -1.0 : 1.0);
    float out1 = 0.66 + 0.24 * sin(a * 2.0 + fi * 2.1);
    vec3 c = vec3(cos(ang) * out1, -0.22 + 0.34 * sin(a * 2.0 + fi * 4.0), sin(ang) * out1 * 0.9);
    d = smin(d, length(q - c) - (0.17 - fi * 0.025), 0.22);
  }
  // 表面の小さな震え
  d += 0.012 * sin(q.x * 9.0 + a * 6.0) * sin(q.y * 8.0 - a * 4.0) * sin(q.z * 9.0 + a * 2.0);
  return d * min(1.0 - squash, 1.0);
}

vec3 slimeNormal(vec3 p, float u, float squash, float hop) {
  const vec2 k = vec2(1.0, -1.0);
  const float e = 0.004;
  return normalize(k.xyy * slimeSdf(p + k.xyy * e, u, squash, hop) + k.yyx * slimeSdf(p + k.yyx * e, u, squash, hop)
    + k.yxy * slimeSdf(p + k.yxy * e, u, squash, hop) + k.xxx * slimeSdf(p + k.xxx * e, u, squash, hop));
}

// 暗いスタジオの映り込み(上の面光源と横の帯)
vec3 studioEnv(vec3 r) {
  vec3 c = mix(vec3(0.02, 0.025, 0.03), vec3(0.2, 0.26, 0.34), smoothstep(-0.2, 0.9, r.y));
  c += vec3(1.5, 1.6, 1.7) * smoothstep(0.88, 0.96, dot(r, normalize(vec3(-0.45, 0.75, 0.5))));
  c += vec3(0.5, 0.65, 0.8) * exp(-pow((r.y - 0.15) * 6.0, 2.0)) * smoothstep(0.3, 0.95, abs(r.x));
  return c;
}

void main() {
  float u = uTime / uLoop;
  float ph = fract(u * 2.0);
  float squash = sin(ph * 6.2831853) * 0.18 * uAmount * uOn;
  float hop = abs(sin(ph * 3.14159265)) * 0.22 * uOn;
  vec3 ro = vCamObj;
  vec3 rd = normalize(vObj - ro);
  // 箱(半径 1.4)に入る位置から進める
  vec3 inv = 1.0 / rd;
  vec3 t0 = (vec3(-1.4) - ro) * inv;
  vec3 t1 = (vec3(1.4) - ro) * inv;
  float t = max(max(min(t0.x, t1.x), min(t0.y, t1.y)), max(min(t0.z, t1.z), 0.0));
  float tFar = min(min(max(t0.x, t1.x), max(t0.y, t1.y)), max(t0.z, t1.z));
  bool hit = false;
  for (int i = 0; i < 72; i++) {
    float d = slimeSdf(ro + rd * t, u, squash, hop);
    if (d < 0.0015) { hit = true; break; }
    t += d * 0.85;
    if (t > tFar) break;
  }
  if (!hit) discard;
  vec3 p = ro + rd * t;
  vec3 n = slimeNormal(p, u, squash, hop);
  vec3 V = -rd;
  vec3 L = normalize(uLightDir);
  float ndv = clamp(dot(n, V), 0.0, 1.0);
  float ndl = dot(n, L) * 0.5 + 0.5;
  float fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);

  // 内側へ進んで厚みを測り、途中の気泡を拾う
  vec3 inward = refract(rd, n, 0.75);
  float thick = 0.0;
  float s = 0.02;
  for (int i = 0; i < 24; i++) {
    float d = slimeSdf(p + inward * s, u, squash, hop);
    if (d > -0.002) break;
    s += max(-d * 0.9, 0.025);
    thick = s;
  }
  // 気泡: 内側の視線との最も近い点で輪を描く(刻みに依存しないので縞が出ない)
  float bubble = 0.0;
  for (int k = 0; k < 7; k++) {
    float fk = float(k);
    float rise = fract(fk * 0.37 + u);
    vec3 c = vec3(0.42 * sin(fk * 2.4), -0.38 + rise * 0.8 + hop, 0.34 * cos(fk * 1.7));
    float rad = 0.03 + 0.012 * fract(fk * 0.61) * 3.0;
    float tc = dot(c - p, inward);
    if (tc < 0.0 || tc > thick) continue;
    float dist = length(p + inward * tc - c);
    float ring = smoothstep(rad * 0.45, rad * 0.92, dist) * smoothstep(rad * 1.08, rad * 0.95, dist);
    bubble += ring * smoothstep(0.0, 0.15, rise) * smoothstep(1.0, 0.85, rise) * 0.5;
  }
  float depthT = clamp(thick / 1.3, 0.0, 1.0);

  // 色: 薄い所は明るく透け、厚い所は深い色
  vec3 body = mix(uColorA, uColorB * 0.55, smoothstep(0.1, 0.9, depthT));
  body *= 0.45 + 0.75 * ndl;
  // 裏から抜けた光(光源の反対側が明るく光る)
  body += uColorA * pow(clamp(dot(inward, -L) * 0.5 + 0.5, 0.0, 1.0), 4.0) * (1.0 - depthT) * 0.9;
  body += studioEnv(inward) * uColorA * (1.0 - depthT) * 0.6;
  body += vec3(0.85, 1.0, 0.9) * min(bubble, 1.0) * 0.8;
  vec3 col = mix(body, studioEnv(reflect(rd, n)), fres);
  float spec = pow(clamp(dot(reflect(-L, n), V), 0.0, 1.0), 180.0);
  col += uLightColor * smoothstep(0.25, 0.5, spec) * 0.9;
  col += mix(uColorA, vec3(1.0), 0.4) * pow(1.0 - ndv, 2.0) * 0.55;
  float alpha = clamp(mix(0.62, 1.0, pow(1.0 - ndv, 1.4)) + depthT * 0.25 + fres + spec, 0.0, 1.0);

  // off: 透けない硬い球(同じ形を単色で)
  vec3 hard = mix(vec3(0.20, 0.23, 0.20), vec3(0.48, 0.53, 0.48), clamp(dot(n, L), 0.0, 1.0));
  hard += uLightColor * spec * 0.15;
  col = mix(hard, col, uOn);
  alpha = mix(1.0, alpha, uOn);

  // 表面の位置の深度を書き、皿や目と正しく前後させる
  vec4 view = viewMatrix * modelMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * view;
  gl_FragDepth = clip.z / clip.w * 0.5 + 0.5;
  float fog = clamp((-view.z - uFogNear) / max(uFogFar - uFogNear, 0.001), 0.0, 1.0);
  col = mix(col, uFogColor, fog * 0.6);
  gl_FragColor = vec4(col, alpha);
}
