// 汀の泡(波打ち際)(HLSL / Shader Model 6.0)
// GLSL 版と同じ泡: 汀からの距離の帯+筋+粒をノイズで崩す。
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
    float    Foam;
    float    Wave;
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
    float shore = sin(phase * 2.0 + i.world.x * 0.45) * Wave;
    float d = i.world.z - shore;
    float3 shallow = float3(0.05, 0.32, 0.36);
    float3 deep = float3(0.008, 0.11, 0.24);
    float3 water = lerp(shallow, deep, smoothstep(0.0, 2.6, d));
    float3 viewDir = normalize(CameraPos - i.world);
    float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
    water = lerp(water, float3(0.45, 0.62, 0.74), fres * 0.55);
    float3 col = Shade(water, n);
    float breakup = Fbm(i.world.xz * 2.6 + float2(cos(phase), sin(phase)) * 0.9);
    float band = exp(-pow((d - 0.10) / 0.30, 2.0));
    float streaks = exp(-pow((d - 0.75) / 0.20, 2.0)) * 0.6
                  + exp(-pow((d - 1.45) / 0.26, 2.0)) * 0.4;
    float lace = smoothstep(0.45, 0.75, Fbm(i.world.xz * 5.5 + float2(sin(phase), cos(phase)) * 1.2));
    float bubbles = pow(Hash21(floor(i.world.xz * 34.0)), 6.0) * exp(-max(d, 0.0) * 1.1);
    float foamAmt = saturate((band * (0.45 + 0.75 * breakup) + streaks * lace + bubbles * 1.6) * Foam * On);
    col = lerp(col, float3(0.92, 0.95, 0.96), foamAmt);
    float alpha = lerp(0.88, 1.0, foamAmt) * smoothstep(-0.55, 0.05, d + (breakup - 0.5) * 0.35);
    if (On < 0.5) alpha = step(0.0, d) * 0.92;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
