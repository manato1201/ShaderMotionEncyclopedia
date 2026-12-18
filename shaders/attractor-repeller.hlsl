// アトラクターとリペラーを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: SV_InstanceID の粒子 300 個を渦巻かせ、半径の倍率で吸い寄せ・反発させる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;
    float    Loop;
    float2   _pad;
};

static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 normalW : TEXCOORD0; float seed : TEXCOORD1; };

float Hash11(float n) { return frac(sin(n * 127.1) * 43758.5453); }
float Seg(float t, float a, float b)
{
    float u = saturate((t - a) / (b - a));
    return u * u * (3.0 - 2.0 * u);
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float x = fmod(Time, Loop);
    float phase = x / Loop;
    float radiusScale;
    if (x < 2.0) radiusScale = lerp(1.0, 0.32, Seg(x, 0.0, 2.0));
    else if (x < 3.0) radiusScale = 0.32;
    else if (x < 4.5) radiusScale = lerp(0.32, 1.65, Seg(x, 3.0, 4.5));
    else radiusScale = lerp(1.65, 1.0, Seg(x, 4.5, 6.0));
    float i = float(v.inst);
    float seed = Hash11(i * 1.37 + 3.0);
    float seed2 = Hash11(i * 2.91 + 11.0);
    float r = (0.55 + seed * 1.85) * radiusScale;
    float angle = seed2 * TAU + phase * TAU * 2.0 + (1.0 - radiusScale) * 1.6;
    float y = 1.45 + sin(phase * TAU * 3.0 + seed * TAU) * 0.28 * radiusScale + (seed2 - 0.5) * 0.5;
    float3 center = float3(cos(angle) * r, y, sin(angle) * r * 0.82);
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normalW = v.normal;
    o.seed = seed;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 base = lerp(float3(0.25, 0.85, 0.95), float3(1.0, 0.60, 0.25), i.seed);
    return float4(base * (0.35 + 0.80 * ndl), 1.0);
}
