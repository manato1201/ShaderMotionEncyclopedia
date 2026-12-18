// 自動露出(明暗への追従)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 画面輝度の分布(明部と暗部の割合)から代表輝度を求め、露出を少し遅れて追従させる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「露出が遅れて追従し被写体が読める明るさに保たれる」、On = 0 が「露出固定で白飛びと黒潰れが起きる」。
// 近似の明記: 実画像のヒストグラム集計ではなく、明部34%・暗部66%の2山分布として代表輝度(対数平均)を解析的に求める最小形。追従の遅れは位相をずらして表す。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(10)
    float    On;            // 1 = 露出が遅れて追従し被写体が読める明るさに保たれる / 0 = 露出固定で白飛びと黒潰れが起きる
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
    float scene = lerp(-1.8, 2.2, tri);
    float lagTri = 1.0 - abs(1.0 - 2.0 * frac(ph - 0.045));
    float sceneLag = lerp(-1.8, 2.2, lagTri);
    float brightFrac = 0.34;
    float lumBright = exp2(scene + 1.6);
    float lumDark = exp2(scene - 1.9);
    float meanLog = brightFrac * log2(lumBright) + (1.0 - brightFrac) * log2(lumDark);
    float meanLogLag = brightFrac * (sceneLag + 1.6) + (1.0 - brightFrac) * (sceneLag - 1.9);
    float exposure = exp2(-lerp(meanLog, meanLogLag, on) * on);
    float windowMask = smoothstep(0.02, -0.02, abs(p.x + 0.42) - 0.30) * smoothstep(0.02, -0.02, abs(p.y - 0.08) - 0.30);
    float3 hdr = lerp(float3(lumDark, lumDark * 0.92, lumDark * 0.85),
                   float3(lumBright, lumBright * 0.96, lumBright * 0.88), windowMask);
    hdr *= 0.75 + 0.25 * sin(p.x * 22.0) * sin(p.y * 18.0);
    float3 col = hdr * exposure * 0.55;
    float bin = floor(uv.x * 16.0);
    float binCenter = -3.0 + bin * 0.4;
    float hist = brightFrac * exp(-pow((binCenter - (scene + 1.6)) * 1.8, 2.0))
               + (1.0 - brightFrac) * exp(-pow((binCenter - (scene - 1.9)) * 1.8, 2.0));
    float bar = step(uv.y, 0.04 + hist * 0.16) * step(0.03, uv.y);
    col = lerp(col, float3(0.95, 0.80, 0.35), bar * 0.85);
    return clamp3(col);
 
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frac(Time / Loop);
    float3 col = shade(i.uv, ph, On);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.18);
    return float4(col, 1.0);
}
