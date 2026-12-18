// オニオンスキン(前後コマの重ね表示)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 現在コマの前後±7コマを薄く重ね、動きの間隔を確認できるようにする。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「前後のコマが薄く重なって動きのつながりが見える」、On = 0 が「現在コマだけが表示される」。
// 近似の明記: 作画は模式図。芯は前後コマの位相をずらして不透明度を落として重ねること。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(10)
    float    On;            // 1 = 前後のコマが薄く重なって動きのつながりが見える / 0 = 現在コマだけが表示される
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
    float3 col = lerp(float3(0.88, 0.87, 0.84), float3(0.95, 0.94, 0.91), uv.y);
    col = lerp(col, float3(0.70, 0.68, 0.64), step(uv.y, 0.16));
    float frame = floor(ph * 24.0);
    for (int i = -7; i <= 7; i++) {
      float fi = float(i);
      float t = frac((frame + fi * on) / 24.0);
      float2 c = float2(lerp(-0.62, 0.62, t), -0.08 + 0.34 * sin(t * TAU));
      float alpha = i == 0 ? 1.0 : (0.34 - abs(fi) * 0.035) * on;
      float3 tint = fi < 0.0 ? float3(0.25, 0.55, 0.95) : float3(0.95, 0.45, 0.25);
      if (i == 0) tint = float3(0.14, 0.14, 0.18);
      float disc = smoothstep(0.105, 0.096, length(p - c));
      float limb = smoothstep(0.040, 0.034, segd(p, c, c + float2(0.16 * sin(t * TAU * 2.0), -0.24)));
      col = lerp(col, tint, max(disc, limb) * alpha);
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
