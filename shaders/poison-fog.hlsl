// 毒霧(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: Mode 0 は渦巻く毒の沼と泡、Mode 1 は fbm の霧の層。
// On = 0 では霧が消え、沼もくすむ。霧の流れは円運動のオフセットでループが一致する。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;
    float    Loop;
    float    On;
    float    Density;
    float    Mode;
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

struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; float3 world : TEXCOORD1; float depth : TEXCOORD2; };

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.world = world.xyz;
    o.depth = clip.w;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float2 off = float2(cos(phase), sin(phase)) * 0.45;
    float3 col;
    float alpha = 1.0;
    if (Mode < 0.5)
    {
        float2 p = i.uv - 0.5;
        float r = length(p) * 2.0;
        float ang = atan2(p.y, p.x) + phase + r * 2.2;
        float2 swirl = float2(cos(ang), sin(ang)) * r;
        float n = Fbm(swirl * 2.6 + off);
        float3 dull = lerp(float3(0.05, 0.07, 0.05), float3(0.10, 0.13, 0.09), n);
        float3 toxic = lerp(float3(0.02, 0.16, 0.04), float3(0.25, 0.85, 0.20), smoothstep(0.35, 0.85, n));
        float2 g = i.uv * 9.0;
        float rnd = Hash21(floor(g));
        float age = frac(rnd + phase / TAU * 3.0);
        float d = length(frac(g) - 0.5);
        float bubble = exp(-abs(d - age * 0.34) * 26.0) * (1.0 - age) * step(0.45, rnd);
        toxic += float3(0.55, 1.0, 0.45) * bubble * 0.7;
        toxic += float3(0.15, 0.55, 0.10) * exp(-r * 2.4) * (0.7 + 0.3 * sin(phase * 2.0));
        col = lerp(dull, toxic, On);
        col *= smoothstep(1.0, 0.92, r) * 0.85 + 0.15;
    }
    else
    {
        float n = Fbm(i.uv * float2(3.4, 3.4) + off + float2(6.2, 2.9));
        float body = smoothstep(0.38, 0.80, n);
        float2 e = smoothstep(0.0, 0.22, i.uv) * smoothstep(1.0, 0.78, i.uv);
        float breathe = 0.75 + 0.25 * sin(phase * 2.0 + i.world.y * 3.0);
        alpha = On * Density * body * e.x * e.y * breathe * 0.42;
        col = lerp(float3(0.05, 0.22, 0.07), float3(0.35, 0.90, 0.30), n);
    }
    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fog), alpha);
}
