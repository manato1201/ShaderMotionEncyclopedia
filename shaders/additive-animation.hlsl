// アディティブアニメーションを頂点シェーダーで動かす(HLSL / Shader Model 6.0)
// 加算の重み value(0..1)で主役の箱に傾きと持ち上がりを足す。歩行の揺れは基本の動きとして常にある。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Motion : register(b0)
{
    float4x4 WorldViewProj;
    float4x4 World;
    float    Time;    // 秒
    float    Loop;    // ループの長さ(秒)
    float2   _pad;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float  mask    : TEXCOORD1;
};

float Smooth01(float a, float b, float x)
{
    float u = clamp((x - a) / (b - a), 0.0, 1.0);
    return u * u * (3.0 - 2.0 * u);
}
float ValueAt(float ph)
{
    float tt = ph * 4.0;
    return Smooth01(0.8, 1.6, tt) * (1.0 - Smooth01(2.8, 3.6, tt));
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 pos = v.pos;
    float mask = (abs(v.pos.x) < 0.31 && v.pos.y > 0.0 && v.pos.y < 1.61 && abs(v.pos.z) < 0.31) ? 1.0 : 0.0;
    float ph = fmod(Time, Loop) / Loop;
    float value = ValueAt(ph);
    if (mask > 0.5)
    {
        float walk = sin(ph * 25.1327) * 0.08;
        pos.x += walk;
        float ang = 0.3 * value;
        float2 q = pos.xy;
        float c = cos(ang);
        float s = sin(ang);
        pos.xy = float2(q.x * c - q.y * s, q.x * s + q.y * c);
        pos.y += value * 0.35;
    }
    o.pos = mul(WorldViewProj, float4(pos, 1.0));
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.mask = mask;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = lerp(float3(0.55, 0.57, 0.60), float3(1.0, 0.69, 0.34), i.mask);
    return float4(base * (0.2 + 0.8 * ndl), 1.0);
}
