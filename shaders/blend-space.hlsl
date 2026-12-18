// ブレンドスペース(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 速度に合わせて歩幅と腕の振りと傾きが増える走り手の影絵と、流れる地面の縞を描く。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「速度で切り替わる動き」、On = 1 が「滑らかに混ざる動き」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 滑らかに混ざる動き / 0 = 速度で切り替わる動き(比較用)
    float    MaxSpeed;  // 最高速度(m/s)(3.2)
    float    BlendWidth;  // 混ぜ幅(0.9)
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


float3 shade(float2 uv, float ph, float on, float maxSpeed, float blendWidth)
{
    float2 p = uv;
    float speedN = 0.5 - 0.5 * cos(ph * TAU);
    float speed = speedN * maxSpeed;
    float quantized = speedN < 0.28 ? 0.0 : (speedN < 0.72 ? 0.45 : 1.0);
    float blendN = lerp(quantized, speedN, on);
    float stride = blendN * 0.16;
    float lean = blendN * 0.10;
    float gait = ph * 8.0 * TAU - 1.1 * sin(ph * TAU) * 3.0;
    float3 col = lerp(float3(0.13, 0.15, 0.20), float3(0.30, 0.38, 0.48), p.y);
    col = lerp(col, float3(0.20, 0.19, 0.17), 1.0 - smoothstep(0.16, 0.18, p.y));
    // 流れる地面の縞(距離と同期)
    float dist = ph * 12.8 - 2.04 * sin(ph * TAU);
    float stripe = smoothstep(0.42, 0.5, frc((p.x * 6.0 + dist * 0.55)));
    col = lerp(col, float3(0.42, 0.40, 0.36), stripe * (1.0 - smoothstep(0.16, 0.18, p.y)) * 0.7);
    // 走り手
    float bob = abs(sin(gait)) * blendN * 0.035;
    float2 hip = float2(0.5, 0.42 + bob);
    float2 shoulder = hip + float2(lean, 0.26);
    float3 suit = float3(0.85, 0.48, 0.22);
    float legSwing = sin(gait) * stride;
    float legSwing2 = sin(gait + 3.14159) * stride;
    float shape = capsule(p, hip, shoulder, 0.052);
    shape = min(shape, circle(p, shoulder + float2(lean * 0.4, 0.11), 0.058));
    shape = min(shape, capsule(p, hip, hip + float2(legSwing, -0.24), 0.040));
    shape = min(shape, capsule(p, hip, hip + float2(legSwing2, -0.24), 0.040));
    shape = min(shape, capsule(p, shoulder, shoulder + float2(-legSwing * 0.9, -0.20), 0.034));
    shape = min(shape, capsule(p, shoulder, shoulder + float2(-legSwing2 * 0.9, -0.20), 0.034));
    col = lerp(col, suit, 1.0 - smoothstep(0.0, 0.006, shape));
    // 速度の目安: 後ろへ流れる風の線
    float wind = 0.0;
    float fi = 0.0;
    for (int i = 0; i < 6; i++) {
      fi += 1.0;
      float wy = 0.30 + fi * 0.09;
      float wx = frc(p.x * 1.4 + dist * 0.35 + fi * 0.37);
      wind += exp(-abs(p.y - wy) * 90.0) * smoothstep(0.0, 0.25, wx) * (1.0 - smoothstep(0.25, 0.55, wx));
    }
    col += float3(0.75, 0.82, 0.90) * wind * blendN * blendWidth * 0.35;
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, MaxSpeed, BlendWidth);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
