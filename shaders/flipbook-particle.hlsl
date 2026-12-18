// フリップブック粒子(HLSL / Shader Model 6.0)
// GLSL 版と同じコマ送り: 寿命からコマと混ぜ具合を作る(絵は手続きの煙)。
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
    float    Speed;
    float    Size;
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
    float age = frac(Time / Loop * Speed + Hash21(floor(i.world.xz * 3.0)));
    float frameF = age * 15.0;
    float blend = frac(frameF);
    float2 c = i.uv - 0.5;
    float r0 = length(c) * (2.6 - age * 1.1);
    float puffA = saturate(1.0 - r0) * (0.55 + 0.45 * Fbm(i.uv * 5.0 + floor(frameF)));
    float puffB = saturate(1.0 - r0 * 0.92) * (0.55 + 0.45 * Fbm(i.uv * 5.0 + floor(frameF) + 1.0));
    float texA = lerp(puffA, puffB, blend);
    float fixedA = saturate(1.0 - length(c) * 2.0) * 0.7;
    texA = lerp(fixedA, texA, On);
    float fade = sin(3.14159 * saturate(age));
    float3 smokeCol = lerp(float3(0.42, 0.30, 0.24), float3(0.52, 0.55, 0.60), smoothstep(0.0, 0.55, age));
    float3 col = smokeCol * (0.55 + 0.45 * i.uv.y) * Size;
    float alpha = texA * fade * 0.85;
    if (alpha < 0.004) discard;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
