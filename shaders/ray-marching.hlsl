// レイマーチング(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 球・箱・輪の距離関数を滑らかに合体させ、光線を進めて面を求め、勾配の法線と影のマーチで陰影をつける。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「影のない平たい形」、On = 1 が「影のある立体」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(10)
    float    On;            // 1 = 影のある立体 / 0 = 影のない平たい形(比較用)
    float    StepCount;  // マーチの歩数(48)
    float    ShadowSoft;  // 影の柔らかさ(0.6)
    float    FogNear;
    float    FogFar;
    float    _pad0;
    float3   LightDir;
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
    float3   FogColor;
    float    _pad5;
};

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos   : SV_Position;
    float2 uv    : TEXCOORD0;
    float  depth : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.depth = clip.w;                               // 透視投影では w が視点からの奥行き
    return o;
}

static const float TAU = 6.28318530718;
float frc(float x) { return x - floor(x); }
float hash21(float2 p) {
  float2 q = frac(p * float2(123.34, 345.45));
  float d = dot(q, q + float2(34.345, 34.345));
  q += float2(d, d);
  return frac(q.x * q.y);
}
float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = frac(p);
  float2 u = f * f * (float2(3.0, 3.0) - f * 2.0);
  float a = hash21(i);
  float b = hash21(i + float2(1.0, 0.0));
  float c = hash21(i + float2(0.0, 1.0));
  float d = hash21(i + float2(1.0, 1.0));
  return lerp(lerp(a, b, u.x), lerp(c, d, u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + float2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}
float capsule(float2 p, float2 a, float2 b, float r) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
float circle(float2 p, float2 c, float r) { return length(p - c) - r; }


float sdBox(float3 p) {
  float dx = abs(p.x) - 0.42;
  float dy = abs(p.y) - 0.42;
  float dz = abs(p.z) - 0.42;
  float ox = max(dx, 0.0);
  float oy = max(dy, 0.0);
  float oz = max(dz, 0.0);
  float outside = sqrt(ox * ox + oy * oy + oz * oz);
  float inside = min(max(dx, max(dy, dz)), 0.0);
  return outside + inside;
}
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return lerp(b, a, h) - k * h * (1.0 - h);
}
float2 mapScene(float3 p) {
  float floorD = p.y + 0.85;
  float sphereD = length(p - float3(-0.45, 0.05, 0.0)) - 0.55;
  float boxD = sdBox(p - float3(0.48, -0.18, 0.10));
  float3 tp = p - float3(0.05, 0.62, -0.15);
  float torusD = length(float2(length(float2(tp.x, tp.z)) - 0.42, tp.y)) - 0.16;
  float blobD = length(p - float3(-0.95, 0.55, 0.25)) - 0.34;
  float blob2D = length(p - float3(0.95, 0.38, -0.30)) - 0.28;
  float d = smin(sphereD, boxD, 0.48);
  d = smin(d, torusD, 0.42);
  d = smin(d, blobD, 0.45);
  d = smin(d, blob2D, 0.40);
  float id = 1.0;
  if (floorD < d) { d = floorD; id = 0.0; }
  return float2(d, id);
}
float3 calcNormal(float3 p) {
  float e = 0.002;
  float d = mapScene(p).x;
  float dx = mapScene(p + float3(e, 0.0, 0.0)).x - d;
  float dy = mapScene(p + float3(0.0, e, 0.0)).x - d;
  float dz = mapScene(p + float3(0.0, 0.0, e)).x - d;
  return normalize(float3(dx, dy, dz));
}

float3 shade(float2 uv, float ph, float on, float stepCount, float shadowSoft)
{
    float2 p = (uv - 0.5) * float2(1.78, 1.0);
    float ang = ph * TAU;
    // カメラが立体のまわりを回る
    float3 ro = float3(sin(ang) * 3.4, 1.15 + 0.35 * sin(ang * 2.0), cos(ang) * 3.4);
    float3 fw = normalize(float3(0.0, -0.05, 0.0) - ro);
    float3 rt = normalize(cross(fw, float3(0.0, 1.0, 0.0)));
    float3 up = cross(rt, fw);
    float3 rd = normalize(fw * 1.55 + rt * p.x + up * p.y);
    // 空
    float3 col = lerp(float3(0.10, 0.12, 0.16), float3(0.32, 0.42, 0.55), clamp(rd.y * 1.6 + 0.45, 0.0, 1.0));
    // マーチ: 距離関数の値だけ進む
    float t = 0.0;
    float hitId = -1.0;
    float steps = floor(stepCount + 0.5);
    float fi = 0.0;
    for (int i = 0; i < 80; i++) {
      fi += 1.0;
      if (fi > steps) { break; }
      float2 h = mapScene(ro + rd * t);
      if (h.x < 0.0015) { hitId = h.y; break; }
      t += h.x * 0.92;
      if (t > 12.0) { break; }
    }
    if (hitId >= 0.0) {
      float3 pos = ro + rd * t;
      float3 n = calcNormal(pos);
      float3 albedo = float3(0.85, 0.45, 0.25);
      if (hitId < 0.5) {
        float checker = frc(floor(pos.x) * 0.5 + floor(pos.z) * 0.5) * 2.0;
        albedo = lerp(float3(0.30, 0.32, 0.36), float3(0.55, 0.57, 0.60), clamp(checker, 0.0, 1.0));
      }
      float3 flatCol = albedo * 0.75;
      // 光と影のマーチ
      float3 lig = normalize(float3(0.55, 0.85, 0.35));
      float dif = clamp(dot(n, lig), 0.0, 1.0);
      float shadow = 1.0;
      float st = 0.03;
      for (int i = 0; i < 24; i++) {
        float h = mapScene(pos + n * 0.01 + lig * st).x;
        shadow = min(shadow, (0.5 + shadowSoft * 14.0) * h / st);
        st += clamp(h, 0.02, 0.25);
        if (st > 3.5) { break; }
      }
      shadow = clamp(shadow, 0.0, 1.0);
      float3 hv = normalize(lig - rd);
      float spec = pow(clamp(dot(n, hv), 0.0, 1.0), 42.0) * 0.55;
      float fres = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0);
      float3 lit = albedo * (0.22 + 0.95 * dif * shadow) + float3(1.0, 0.95, 0.88) * spec * shadow;
      lit += float3(0.35, 0.50, 0.70) * fres * 0.35;
      lit = lerp(lit, float3(0.32, 0.42, 0.55), 1.0 - exp(-t * 0.045));
      col = lerp(flatCol, lit, on);
    }
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, StepCount, ShadowSoft);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
