// ソフトパーティクル(深度フェード)(HLSL / Shader Model 6.0)
// GLSL 版と同じ交差フェード: 水面と岩への距離で透明度を落とす。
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
    float    FadeRange;
    float    Opacity;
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
    float2 c = i.uv - 0.5;
    float texA = saturate(1.0 - length(c) * 2.1) * (0.6 + 0.4 * Fbm(i.uv * 6.0));
    float age = frac(Time / Loop * 2.0 + Hash21(floor(i.world.xz * 3.0)));
    float fadeAge = smoothstep(0.0, 0.06, age) * (1.0 - smoothstep(0.55, 1.0, age));
    float fadeWater = smoothstep(0.0, FadeRange, i.world.y - 0.34);
    float dRock = length(i.world - float3(-1.35, 0.42, -0.5)) - 0.62;
    dRock = min(dRock, length(i.world - float3(1.3, 0.38, -0.75)) - 0.55);
    dRock = min(dRock, length(i.world - float3(0.25, 0.30, -1.45)) - 0.5);
    float fadeRock = smoothstep(-0.04, FadeRange, dRock);
    float soft = min(fadeWater, fadeRock);
    float alpha = texA * fadeAge * Opacity * lerp(1.0, soft, On);
    if (alpha < 0.004) discard;
    float3 col = lerp(float3(0.62, 0.68, 0.74), float3(0.88, 0.90, 0.94), i.uv.y);
    alpha = alpha;
    float fogF = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fogF * fogF), alpha);
}
