// フレームブレンド(コマ間の二重像)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 前後コマを半透明で重ね、主像を補間位置に置いて時間の段差を和らげる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「前後のコマが二重像として残り動きが滑らかに見える」、On = 0 が「低フレームレートのまま段差が見える」。
// 近似の明記: 実映像のコマ合成ではなく、移動する円で前後コマの重ねと主像の補間位置を示す最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(5)
    float    On;            // 1 = 前後のコマが二重像として残り動きが滑らかに見える / 0 = 低フレームレートのまま段差が見える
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
    float frames = 6.0;
    float stepped = floor(ph * frames) / frames;
    float3 col = lerp(float3(0.10, 0.12, 0.16), float3(0.20, 0.23, 0.30), uv.y);
    col = lerp(col, float3(0.16, 0.20, 0.16), step(uv.y, 0.24));
    for (int i = -1; i <= 1; i++) {
      float fi = float(i);
      float t = lerp(stepped, ph + fi / frames, on);
      float2 c = float2(lerp(-0.65, 0.65, frac(t)), -0.05 + 0.22 * sin(frac(t) * TAU));
      float alpha = i == 0 ? 1.0 : 0.38 * on;
      float disc = smoothstep(0.115, 0.105, length(p - c));
      col = lerp(col, float3(0.95, 0.62, 0.28), disc * alpha);
    }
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
