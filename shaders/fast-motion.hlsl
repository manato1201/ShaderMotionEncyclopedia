// ファストモーション(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 走り手と時計と流れる景色が、同じ倍率で速く進む様子を描く。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「通常の速さ」、On = 1 が「4倍速の世界」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = 4倍速の世界 / 0 = 通常の速さ(比較用)
    float    SpeedScale;  // 速さの倍率(4.0)
    float    GhostAmt;  // 残像の強さ(0.7)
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


float3 shade(float2 uv, float ph, float on, float speedScale, float ghostAmt)
{
    float2 p = uv;
    float scale = lerp(1.0, speedScale, on);
    float3 col = lerp(float3(0.16, 0.18, 0.24), float3(0.36, 0.44, 0.56), p.y);
    col = lerp(col, float3(0.22, 0.20, 0.18), 1.0 - smoothstep(0.16, 0.18, p.y));
    // 流れる柱
    float flow = ph * 3.0 * scale;
    float pillar = smoothstep(0.06, 0.09, frc(p.x * 3.0 + flow)) * (1.0 - smoothstep(0.16, 0.20, frc(p.x * 3.0 + flow)));
    col = lerp(col, float3(0.28, 0.30, 0.36), pillar * smoothstep(0.16, 0.20, p.y) * 0.8);
    // 時計(右上): 針も同じ倍率で回る
    float2 clockC = float2(0.82, 0.76);
    float clockD = length((p - clockC) * float2(1.5, 1.0));
    col = lerp(col, float3(0.92, 0.90, 0.85), 1.0 - smoothstep(0.105, 0.115, clockD));
    col = lerp(col, float3(0.20, 0.20, 0.24), (1.0 - smoothstep(0.115, 0.125, clockD)) * smoothstep(0.105, 0.115, clockD));
    float minuteAng = -ph * TAU * scale + 1.5708;
    float hourAng = -ph * TAU * scale / 12.0 + 1.5708;
    float2 minuteTip = clockC + float2(cos(minuteAng) * 0.055, sin(minuteAng) * 0.085);
    float2 hourTip = clockC + float2(cos(hourAng) * 0.036, sin(hourAng) * 0.055);
    float hands = min(capsule(p, clockC, minuteTip, 0.006), capsule(p, clockC, hourTip, 0.008));
    col = lerp(col, float3(0.12, 0.12, 0.16), 1.0 - smoothstep(0.0, 0.004, hands));
    // 走り手と残像
    float gait = ph * TAU * 3.0 * scale;
    float fi = 0.0;
    for (int i = 0; i < 3; i++) {
      float back = fi * 0.045;
      float g = gait - fi * 0.85;
      float bob = abs(sin(g)) * 0.03;
      float2 hip = float2(0.44 - back, 0.42 + bob);
      float2 shoulder = hip + float2(0.07, 0.25);
      float swing = sin(g) * 0.15;
      float shape = capsule(p, hip, shoulder, 0.052);
      shape = min(shape, circle(p, shoulder + float2(0.03, 0.11), 0.058));
      shape = min(shape, capsule(p, hip, hip + float2(swing, -0.24), 0.040));
      shape = min(shape, capsule(p, hip, hip + float2(-swing, -0.24), 0.040));
      shape = min(shape, capsule(p, shoulder, shoulder + float2(-swing * 0.9, -0.20), 0.034));
      shape = min(shape, capsule(p, shoulder, shoulder + float2(swing * 0.9, -0.20), 0.034));
      float alpha = fi < 0.5 ? 1.0 : ghostAmt * on * (0.34 - fi * 0.11);
      col = lerp(col, float3(0.25, 0.55, 0.85), (1.0 - smoothstep(0.0, 0.006, shape)) * alpha);
      fi += 1.0;
    }
    // 風の線
    float wind = 0.0;
    float fj = 0.0;
    for (int j = 0; j < 5; j++) {
      fj += 1.0;
      float wy = 0.28 + fj * 0.11;
      float wx = frc(p.x * 1.2 + flow * 0.8 + fj * 0.41);
      wind += exp(-abs(p.y - wy) * 110.0) * smoothstep(0.0, 0.2, wx) * (1.0 - smoothstep(0.2, 0.5, wx));
    }
    col += float3(0.85, 0.90, 0.95) * wind * on * 0.4;
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, SpeedScale, GhostAmt);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
