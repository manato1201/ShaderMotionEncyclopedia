// スライム(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。箱の中をレイマーチし、球と楕円体の距離関数を滑らかに結合する。
// 箱は原点中心・一辺 2.8、拡大は一様(回転なし)を前提にする。深度は SV_Depth で書く。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;
    float    Loop;
    float    On;
    float    Amount;
    float    FogNear;
    float3   ColorA;
    float    FogFar;
    float3   ColorB;
    float    _pad0;
    float3   LightDir;
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   FogColor;
    float    _pad3;
};

struct VSOut
{
    float4 pos : SV_Position;
    float3 obj : TEXCOORD0;
    float3 cam : TEXCOORD1;
};

VSOut VSMain(float3 pos : POSITION)
{
    VSOut o;
    float scale = length(float3(World._m00, World._m10, World._m20));
    o.obj = pos;
    o.cam = (CameraPos - float3(World._m03, World._m13, World._m23)) / scale;
    o.pos = mul(ViewProj, mul(World, float4(pos, 1.0)));
    return o;
}

// 滑らかな和: 近い形どうしをなだらかにつなぐ
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return lerp(b, a, h) - k * h * (1.0 - h);
}

// 楕円体までの距離(近似)
float sdEllipsoid(float3 p, float3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 0.0001);
}

// 体: 本体・床に広がる裾・遅れて揺れる頭頂・出入りする小滴
float slimeSdf(float3 p, float u, float squash, float hop) {
  float widen = 1.0 + squash * 0.55;
  float3 q = (p - float3(0.0, hop, 0.0)) / float3(widen, 1.0 - squash, widen);
  float a = u * 6.2831853;
  float d = sdEllipsoid(q - float3(0.0, -0.04, 0.0), float3(0.76, 0.66, 0.74));
  d = smin(d, length(q - float3(0.05 * sin(a * 2.0), 0.5 + 0.09 * sin(a * 4.0 - 1.2), -0.04)) - 0.3, 0.3);
  d = smin(d, sdEllipsoid(p - float3(0.0, -0.55, 0.0), float3(0.9 + squash * 0.45, 0.13, 0.86 + squash * 0.45)), 0.24);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float ang = fi * 2.3 + a * (fi == 1.0 ? -1.0 : 1.0);
    float out1 = 0.66 + 0.24 * sin(a * 2.0 + fi * 2.1);
    float3 c = float3(cos(ang) * out1, -0.22 + 0.34 * sin(a * 2.0 + fi * 4.0), sin(ang) * out1 * 0.9);
    d = smin(d, length(q - c) - (0.17 - fi * 0.025), 0.22);
  }
  // 表面の小さな震え
  d += 0.012 * sin(q.x * 9.0 + a * 6.0) * sin(q.y * 8.0 - a * 4.0) * sin(q.z * 9.0 + a * 2.0);
  return d * min(1.0 - squash, 1.0);
}

float3 slimeNormal(float3 p, float u, float squash, float hop) {
  static const float2 k = float2(1.0, -1.0);
  static const float e = 0.004;
  return normalize(k.xyy * slimeSdf(p + k.xyy * e, u, squash, hop) + k.yyx * slimeSdf(p + k.yyx * e, u, squash, hop)
    + k.yxy * slimeSdf(p + k.yxy * e, u, squash, hop) + k.xxx * slimeSdf(p + k.xxx * e, u, squash, hop));
}

// 暗いスタジオの映り込み(上の面光源と横の帯)
float3 studioEnv(float3 r) {
  float3 c = lerp(float3(0.02, 0.025, 0.03), float3(0.2, 0.26, 0.34), smoothstep(-0.2, 0.9, r.y));
  c += float3(1.5, 1.6, 1.7) * smoothstep(0.88, 0.96, dot(r, normalize(float3(-0.45, 0.75, 0.5))));
  c += float3(0.5, 0.65, 0.8) * exp(-pow((r.y - 0.15) * 6.0, 2.0)) * smoothstep(0.3, 0.95, abs(r.x));
  return c;
}

struct PSOut
{
    float4 color : SV_Target;
    float  depth : SV_Depth;
};

PSOut PSMain(VSOut i)
{
  float u = Time / Loop;
  float ph = frac(u * 2.0);
  float squash = sin(ph * 6.2831853) * 0.18 * Amount * On;
  float hop = abs(sin(ph * 3.14159265)) * 0.22 * On;
  float3 ro = i.cam;
  float3 rd = normalize(i.obj - ro);
  // 箱(半径 1.4)に入る位置から進める
  float3 inv = 1.0 / rd;
  float3 t0 = (float3(-1.4, -1.4, -1.4) - ro) * inv;
  float3 t1 = (float3(1.4, 1.4, 1.4) - ro) * inv;
  float t = max(max(min(t0.x, t1.x), min(t0.y, t1.y)), max(min(t0.z, t1.z), 0.0));
  float tFar = min(min(max(t0.x, t1.x), max(t0.y, t1.y)), max(t0.z, t1.z));
  bool hit = false;
  for (int stepA = 0; stepA < 72; stepA++) {
    float d = slimeSdf(ro + rd * t, u, squash, hop);
    if (d < 0.0015) { hit = true; break; }
    t += d * 0.85;
    if (t > tFar) break;
  }
  if (!hit) discard;
  float3 p = ro + rd * t;
  float3 n = slimeNormal(p, u, squash, hop);
  float3 V = -rd;
  float3 L = normalize(LightDir);
  float ndv = clamp(dot(n, V), 0.0, 1.0);
  float ndl = dot(n, L) * 0.5 + 0.5;
  float fres = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);

  // 内側へ進んで厚みを測り、途中の気泡を拾う
  float3 inward = refract(rd, n, 0.75);
  float thick = 0.0;
  float s = 0.02;
  for (int stepB = 0; stepB < 24; stepB++) {
    float d = slimeSdf(p + inward * s, u, squash, hop);
    if (d > -0.002) break;
    s += max(-d * 0.9, 0.025);
    thick = s;
  }
  // 気泡: 内側の視線との最も近い点で輪を描く(刻みに依存しないので縞が出ない)
  float bubble = 0.0;
  for (int k = 0; k < 7; k++) {
    float fk = float(k);
    float rise = frac(fk * 0.37 + u);
    float3 c = float3(0.42 * sin(fk * 2.4), -0.38 + rise * 0.8 + hop, 0.34 * cos(fk * 1.7));
    float rad = 0.03 + 0.012 * frac(fk * 0.61) * 3.0;
    float tc = dot(c - p, inward);
    if (tc < 0.0 || tc > thick) continue;
    float dist = length(p + inward * tc - c);
    float ring = smoothstep(rad * 0.45, rad * 0.92, dist) * smoothstep(rad * 1.08, rad * 0.95, dist);
    bubble += ring * smoothstep(0.0, 0.15, rise) * smoothstep(1.0, 0.85, rise) * 0.5;
  }
  float depthT = clamp(thick / 1.3, 0.0, 1.0);

  // 色: 薄い所は明るく透け、厚い所は深い色
  float3 body = lerp(ColorA, ColorB * 0.55, smoothstep(0.1, 0.9, depthT));
  body *= 0.45 + 0.75 * ndl;
  // 裏から抜けた光(光源の反対側が明るく光る)
  body += ColorA * pow(clamp(dot(inward, -L) * 0.5 + 0.5, 0.0, 1.0), 4.0) * (1.0 - depthT) * 0.9;
  body += studioEnv(inward) * ColorA * (1.0 - depthT) * 0.6;
  body += float3(0.85, 1.0, 0.9) * min(bubble, 1.0) * 0.8;
  float3 col = lerp(body, studioEnv(reflect(rd, n)), fres);
  float spec = pow(clamp(dot(reflect(-L, n), V), 0.0, 1.0), 180.0);
  col += LightColor * smoothstep(0.25, 0.5, spec) * 0.9;
  col += lerp(ColorA, float3(1.0, 1.0, 1.0), 0.4) * pow(1.0 - ndv, 2.0) * 0.55;
  float alpha = clamp(lerp(0.62, 1.0, pow(1.0 - ndv, 1.4)) + depthT * 0.25 + fres + spec, 0.0, 1.0);

  // off: 透けない硬い球(同じ形を単色で)
  float3 hard = lerp(float3(0.20, 0.23, 0.20), float3(0.48, 0.53, 0.48), clamp(dot(n, L), 0.0, 1.0));
  hard += LightColor * spec * 0.15;
  col = lerp(hard, col, On);
  alpha = lerp(1.0, alpha, On);

    PSOut o;
    float4 clip = mul(ViewProj, mul(World, float4(p, 1.0)));
    o.depth = clip.z / clip.w;
    float fog = saturate((clip.w - FogNear) / max(FogFar - FogNear, 0.001));
    o.color = float4(lerp(col, FogColor, fog * 0.6), alpha);
    return o;
}
