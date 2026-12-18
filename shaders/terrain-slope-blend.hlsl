// 地形の斜面ブレンド(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: slope = 1 - normal.y の smoothstep(+fbm の揺らぎ)で岩マスクを作る。
// On = 0 では比較用の「効果なし」になる。時間係数は整数周期でループが一致する。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;
    float    Loop;
    float    On;
    float    Slope;
    float    Breakup;
    float    FogNear;
    float    FogFar;
    float3   LightDir;
    float    _padL;
    float3   LightColor;
    float    _padC;
    float3   SkyColor;
    float    _padS;
    float3   GroundColor;
    float    _padG;
    float3   FogColor;
    float    _padF;
};

static const float TAU = 6.28318530718;
float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}
float VNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1.0, 0.0)), u.x),
                lerp(Hash21(i + float2(0.0, 1.0)), Hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float Fbm(float2 p)
{
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++)
    {
        v += a * VNoise(p);
        p = p * 2.03 + float2(11.7, 5.3);
        a *= 0.5;
    }
    return v;
}
float3 Shade(float3 albedo, float3 n)
{
    float ndl = max(dot(n, LightDir), 0.0);
    float3 amb = lerp(GroundColor, SkyColor, n.y * 0.5 + 0.5);
    return albedo * (LightColor * ndl * 0.52 + amb * 0.75);
}


struct VSIn { float3 pos : POSITION; float3 nrm : NORMAL; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; float3 world : TEXCOORD1; float3 normal : TEXCOORD2; float depth : TEXCOORD3; };

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.world = world.xyz;
    o.normal = normalize(mul((float3x3)World, v.nrm));
    o.depth = clip.w;
    return o;
}

// 岩肌: 3D のノイズで地層・割れ目・粒を作る(急斜面でも引き伸ばされない)
float Hash31(float3 p) {
  p = frac(p * 0.3183099 + float3(0.1, 0.2, 0.3));
  p *= 17.0;
  return frac(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float VNoise3(float3 x) {
  float3 i = floor(x);
  float3 f = frac(x);
  f = f * f * (3.0 - 2.0 * f);
  return lerp(lerp(lerp(Hash31(i), Hash31(i + float3(1.0, 0.0, 0.0)), f.x),
                 lerp(Hash31(i + float3(0.0, 1.0, 0.0)), Hash31(i + float3(1.0, 1.0, 0.0)), f.x), f.y),
             lerp(lerp(Hash31(i + float3(0.0, 0.0, 1.0)), Hash31(i + float3(1.0, 0.0, 1.0)), f.x),
                 lerp(Hash31(i + float3(0.0, 1.0, 1.0)), Hash31(i + float3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
float3 RockColor(float3 p) {
  float warp = VNoise3(p * 1.7) * 2.0 + VNoise3(p * 4.1);
  float strata = VNoise3(float3(p.x * 0.6, p.y * 7.0 + warp * 1.3, p.z * 0.6));
  float3 col = lerp(float3(0.07, 0.062, 0.056), float3(0.26, 0.225, 0.185), smoothstep(0.2, 0.8, strata));
  float crack = 1.0 - smoothstep(0.015, 0.07, abs(VNoise3(p * float3(5.0, 3.0, 5.0) + warp) - 0.5));
  col *= 1.0 - 0.28 * crack * smoothstep(0.4, 0.75, VNoise3(p * 2.3));
  return col * (0.7 + 0.6 * VNoise3(p * 17.0));
}
float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float3 n = normalize(i.normal);
    float slope = 1.0 - n.y;
    float breakup = (Fbm(i.world.xz * 1.6) - 0.5) * 0.38 * Breakup;
    float rock = smoothstep(Slope - 0.10, Slope + 0.12, slope + breakup) * On;
    float patchN = Fbm(i.world.xz * 0.55 + 7.0);
    float3 grass = lerp(float3(0.028, 0.105, 0.024), float3(0.085, 0.19, 0.038), patchN);
    grass = lerp(grass, float3(0.30, 0.24, 0.07),
                 smoothstep(0.62, 0.82, Fbm(i.world.xz * 0.35 + 21.0)) * 0.55);
    grass *= 0.82 + 0.36 * VNoise(i.world.xz * 14.0);
    grass *= 1.0 + 0.045 * sin(phase * 2.0 + Fbm(i.world.xz * 2.0) * 9.0);
    float3 rockCol = RockColor(i.world);
    float3 albedo = lerp(grass, rockCol, rock);
    float scree = rock * (1.0 - rock) * 4.0;
    albedo = lerp(albedo, float3(0.27, 0.23, 0.18), scree * 0.38);
    float3 col = Shade(albedo, n) * (1.0 - 0.22 * slope * rock);
    float alpha = 1.0;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
