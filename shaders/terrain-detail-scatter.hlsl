// 地形ディテールの自動配置(PCG)(HLSL / Shader Model 6.0)
// GLSL 版と同じ地面マスク: 湿り気・斜面・道で色を決める。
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
    float    Moisture;
    float    PathWidth;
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

float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float3 n = normalize(i.normal);
    float slope = 1.0 - n.y;
    float moist = smoothstep(0.38, 0.68, Fbm(i.world.xz * 0.42 + 13.0)) * Moisture;
    float3 dry = lerp(float3(0.10, 0.16, 0.04), float3(0.20, 0.20, 0.06), Fbm(i.world.xz * 0.7 + 4.0));
    float3 lush = lerp(float3(0.025, 0.11, 0.03), float3(0.06, 0.19, 0.045), Fbm(i.world.xz * 1.1 + 9.0));
    float3 albedo = lerp(dry, lush, moist);
    albedo *= 0.85 + 0.3 * VNoise(i.world.xz * 16.0);
    albedo = lerp(albedo, float3(0.16, 0.14, 0.12), smoothstep(0.30, 0.5, slope) * 0.8);
    float pd = abs(i.world.z - sin(i.world.x * 0.55) * 1.15);
    float path = (1.0 - smoothstep(PathWidth - 0.12, PathWidth + 0.10, pd)) * On;
    float3 dirt = float3(0.26, 0.19, 0.11) * (0.8 + 0.4 * Hash21(floor(i.world.xz * 30.0)));
    albedo = lerp(albedo, dirt, path);
    float3 offCol = lerp(float3(0.05, 0.14, 0.035), float3(0.09, 0.19, 0.045), Fbm(i.world.xz * 0.8));
    albedo = lerp(offCol, albedo, On);
    float3 col = Shade(albedo, n);
    float alpha = 1.0;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
