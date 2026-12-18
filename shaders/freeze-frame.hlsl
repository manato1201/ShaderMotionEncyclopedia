// フリーズフレームを頂点シェーダーで動かす(HLSL / Shader Model 6.0)
// 動作の進み value(0..1)で主役の箱を跳ばせる。頂点 value=0.5 で 2 秒間止まる。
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

float EaseInOut(float u) { return u * u * (3.0 - 2.0 * u); }
float ValueAt(float ph)
{
    float tt = ph * 6.0;
    if (tt < 1.0) return 0.25 * EaseInOut(tt);
    if (tt < 2.0) return 0.25 + 0.25 * EaseInOut(tt - 1.0);
    if (tt < 4.0) return 0.5;
    if (tt < 5.0) return 0.5 + 0.3 * EaseInOut(tt - 4.0);
    return 0.8 + 0.2 * EaseInOut(tt - 5.0);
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
        float airU = clamp((value - 0.25) / 0.55, 0.0, 1.0);
        float h = (value > 0.25 && value < 0.8) ? 1.05 * 4.0 * airU * (1.0 - airU) : 0.0;
        pos.y += h * 0.6;
        pos.x += -0.8 + 1.6 * clamp((value - 0.2) / 0.65, 0.0, 1.0);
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
