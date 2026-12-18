// タップ起点の波紋(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 起点からの距離を伝播速度で割った遅延で、各要素の反応開始をずらす。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「触れた場所から近い順に反応が広がる」、On = 0 が「起点と無関係に全要素が一斉に反応する」。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(5)
    float    On;            // 1 = 触れた場所から近い順に反応が広がる / 0 = 起点と無関係に全要素が一斉に反応する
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
    float2 grid = float2(13.0, 8.0);
    float2 cell = floor(float2(uv.x, uv.y) * grid);
    float2 center = (cell + 0.5) / grid;
    float2 origin = float2(0.30 + 0.40 * step(0.5, ph), 0.55);
    float dist = length((center - origin) * float2(1.78, 1.0));
    float localPh = frac(ph * 2.0);
    float delay = dist * 0.85 * on;
    float react = exp(-pow((localPh - delay) * 5.0, 2.0));
    float2 local = (frac(float2(uv.x, uv.y) * grid) - 0.5) * float2(1.78, 1.0) * 2.0 / grid.y;
    float radius = 0.16 + 0.30 * react;
    float dotMask = smoothstep(radius, radius - 0.05, length(local));
    float3 col = float3(0.07, 0.09, 0.13);
    col = lerp(col, lerp(float3(0.35, 0.45, 0.60), float3(1.0, 0.72, 0.30), react), dotMask);
    float ring = exp(-abs(dist - localPh / 0.85) * 22.0) * on;
    col += float3(0.4, 0.7, 1.0) * ring * 0.5;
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
