// 熱気と煙の上昇（熱浮力の対流）(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 温度差から浮力を作り、温まった空気ほど速く渦を巻いて立ち上らせる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「煙が渦を巻きながら立ち上る」、On = 0 が「浮力なしで煙が横へ流れるだけになる」。
// 近似の明記: 流体シミュレーションではなく、浮力 a∝温度差 で上昇速度が決まる関係を粒子の寿命と速度に写す最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(4)
    float    On;            // 1 = 煙が渦を巻きながら立ち上る / 0 = 浮力なしで煙が横へ流れるだけになる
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
    o.depth = clip.w;
    return o;
}

static const float TAU = 6.28318530718;
float hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = frac(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  return lerp(lerp(hash21(i), hash21(i + float2(1.0, 0.0)), u.x),
             lerp(hash21(i + float2(0.0, 1.0)), hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + float2(17.3, 9.1); a *= 0.5; }
  return v;
}
float segd(float2 p, float2 a, float2 b) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
float3 clamp3(float3 c) {
  return float3(clamp(c.x, 0.0, 1.0), clamp(c.y, 0.0, 1.0), clamp(c.z, 0.0, 1.0));
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float3 col = lerp(float3(0.06, 0.07, 0.12), float3(0.14, 0.15, 0.22), uv.y);
    float plume = 0.0;
    float heat = 0.0;
    for (int i = 0; i < 22; i++) {
      float fi = float(i);
      float life = frac(fi / 22.0 + ph * (0.55 + 0.45 * on));
      float temp = exp(-life * 2.2);
      float riseSpeed = lerp(0.25, 0.25 + 1.5 * temp, on);
      float y = lerp(-0.38, 0.48, pow(life, lerp(1.0, 0.62, on)));
      float sway = sin(life * 9.0 - ph * TAU * 2.0 + fi) * 0.10 * life * on;
      float drift = (1.0 - on) * life * 0.55;
      float2 c = float2(sway + drift + (hash21(float2(fi, 4.0)) - 0.5) * 0.16, y);
      float size = 0.05 + life * 0.16;
      float puff = exp(-pow(length(p - c) / size, 2.0));
      plume += puff * (1.0 - life * 0.7);
      heat += puff * temp;
    }
    col += float3(0.55, 0.56, 0.60) * clamp(plume, 0.0, 1.0) * 0.55;
    col += float3(1.0, 0.45, 0.12) * clamp(heat, 0.0, 1.0) * 0.8;
    float fire = exp(-length((p - float2(0.0, -0.42)) * float2(1.6, 2.6)) * 4.5);
    col += float3(1.0, 0.55, 0.15) * fire * (0.8 + 0.3 * sin(ph * TAU * 3.0));
    col = lerp(col, float3(0.10, 0.08, 0.07), step(uv.y, 0.08));
    return col;
 
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frac(Time / Loop);
    float3 col = shade(i.uv, ph, On);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.18);
    return float4(col, 1.0);
}
