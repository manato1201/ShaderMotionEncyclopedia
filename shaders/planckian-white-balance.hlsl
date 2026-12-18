// 色温度とホワイトバランス補正(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 照明の色温度から光源色を求め、その逆数ゲインで白の基準を移して色被りを打ち消す。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「照明が変わっても白いマグが白に戻る」、On = 0 が「光源の色がそのまま被る」。
// 近似の明記: 色温度から光源色への変換は経験的近似式。補正はチャンネルごとのゲイン(フォン・クリース型)の最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(10)
    float    On;            // 1 = 照明が変わっても白いマグが白に戻る / 0 = 光源の色がそのまま被る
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
float3 kelvinColor(float temp) {
  float t = temp / 100.0;
  float r = t <= 66.0 ? 1.0 : clamp(1.2929 * pow(t - 60.0, -0.1332), 0.0, 1.0);
  float g = t <= 66.0 ? clamp((0.3901 * log(max(t, 1.0)) - 0.6318), 0.0, 1.0)
                      : clamp(1.1299 * pow(t - 60.0, -0.0755), 0.0, 1.0);
  float b = t >= 66.0 ? 1.0 : (t <= 19.0 ? 0.0 : clamp(0.5432 * log(max(t - 10.0, 1.0)) - 1.1962, 0.0, 1.0));
  return float3(r, g, b);
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float temp = lerp(2700.0, 6500.0, tri);
    float3 illuminant = kelvinColor(temp);
    float3 gain = float3(1.0 / max(illuminant.x, 0.05), 1.0 / max(illuminant.y, 0.05), 1.0 / max(illuminant.z, 0.05));
    gain /= max(gain.x, max(gain.y, gain.z));
    float3 albedo = float3(0.92, 0.92, 0.90);
    if (uv.x > 0.36 && uv.x < 0.64 && uv.y > 0.30 && uv.y < 0.72) albedo = float3(0.75, 0.30, 0.25);
    if (uv.x >= 0.64 && uv.y > 0.30 && uv.y < 0.72) albedo = float3(0.30, 0.55, 0.35);
    if (uv.y <= 0.30) albedo = float3(0.45, 0.34, 0.24);
    float3 lit = albedo * illuminant * 1.25;
    float3 col = lerp(lit, lit * lerp(float3(1.0, 1.0, 1.0), gain, on), 1.0);
    float mug = smoothstep(0.02, -0.02, abs(p.x + 0.48) - 0.13) * step(abs(p.y + 0.02), 0.16);
    col = lerp(col, lerp(float3(0.95, 0.95, 0.93) * illuminant * 1.25,
                       float3(0.95, 0.95, 0.93) * illuminant * gain * 1.25, on), mug);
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
