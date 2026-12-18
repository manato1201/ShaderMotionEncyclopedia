// 草原の草マスク(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: マスクで葉の高さと色を決める(uv.y = 高さの割合)。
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
    float    MaskThr;
    float    Wind;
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
    float moist = smoothstep(0.40, 0.70, Fbm(i.world.xz * 0.40 + 19.0));
    float pd = abs(i.world.z - (i.world.x * 0.42 - 0.4));
    float pathFree = saturate((pd - 0.42) / 0.35);
    float mask = moist * pathFree;
    float density = smoothstep(MaskThr - 0.22, MaskThr + 0.18, mask);
    float grow = lerp(1.0, density, On);
    float gust = 0.5 + 0.5 * sin(dot(i.world.xz, float2(0.94, -0.34)) * 1.9 - phase * 2.0);
    float3 rootCol = lerp(float3(0.10, 0.12, 0.03), float3(0.02, 0.07, 0.02), mask);
    float3 tipCol = lerp(float3(0.34, 0.36, 0.10), float3(0.10, 0.34, 0.07), mask);
    float3 albedo = lerp(rootCol, tipCol, i.uv.y * grow);
    albedo *= 1.0 + 0.10 * gust * i.uv.y * Wind;
    float3 col = Shade(albedo, float3(n.x * 0.4, 0.9, n.z * 0.4));
    float alpha = 1.0;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
