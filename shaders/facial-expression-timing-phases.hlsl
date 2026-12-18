// 表情の立ち上がりと消え方(演技のタイミング)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 眉・目・口で立ち上がりの遅延と戻りの速さを変え、表情の演技タイミングを作る。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「眉が先に上がり目・口が遅れて開いてゆっくり戻る」、On = 0 が「全パーツが瞬時に同時切り替えになる」。
// 近似の明記: 顔の造形ではなく、パーツごとの遅延(眉0・目0.04・口0.09ループ)と非対称な立ち上がり/戻りの位相計算を模式顔で示す最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(10)
    float    On;            // 1 = 眉が先に上がり目・口が遅れて開いてゆっくり戻る / 0 = 全パーツが瞬時に同時切り替えになる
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
float partPhase(float ph, float delay, float on) {
  float t = frac(ph - delay * on);
  float rise = smoothstep(0.05, 0.22, t);
  float fall = 1.0 - smoothstep(0.45, 0.85, t);
  float smoothVal = rise * fall;
  float stepVal = step(0.05, t) * (1.0 - step(0.45, t));
  return lerp(stepVal, smoothVal, on);
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float brow = partPhase(ph, 0.00, on);
    float eye = partPhase(ph, 0.04, on);
    float mouth = partPhase(ph, 0.09, on);
    float3 col = lerp(float3(0.16, 0.18, 0.24), float3(0.30, 0.32, 0.40), uv.y);
    float face = smoothstep(0.02, -0.02, length(p * float2(1.25, 1.0)) - 0.42);
    col = lerp(col, float3(0.96, 0.80, 0.66), face);
    float browY = 0.20 + brow * 0.07;
    float browD = min(segd(p, float2(-0.30, browY), float2(-0.10, browY + brow * 0.03)),
                      segd(p, float2(0.10, browY + brow * 0.03), float2(0.30, browY)));
    col = lerp(col, float3(0.16, 0.10, 0.08), smoothstep(0.018, 0.010, browD));
    float eyeOpen = 0.018 + eye * 0.045;
    float eyeD = min(length((p - float2(-0.20, 0.06)) * float2(1.0, 0.05 / eyeOpen)),
                     length((p - float2(0.20, 0.06)) * float2(1.0, 0.05 / eyeOpen)));
    col = lerp(col, float3(0.10, 0.08, 0.08), smoothstep(0.055, 0.045, eyeD));
    float mouthOpen = 0.012 + mouth * 0.075;
    float mouthD = length((p - float2(0.0, -0.20)) * float2(1.0, 0.06 / mouthOpen));
    col = lerp(col, float3(0.55, 0.22, 0.20), smoothstep(0.11, 0.09, mouthD));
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
