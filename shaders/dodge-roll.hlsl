// 回避ローリングを頂点シェーダーで動かす(HLSL / Shader Model 6.0)
// 進み具合 p(0=左、1=右)で主役の箱を -360° 回しながら横へ運ぶ。一回転と移動距離 2.5 が同期する。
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
    if (ph < 0.12) return 0.0;
    if (ph < 0.42) return EaseInOut((ph - 0.12) / 0.3);
    if (ph < 0.58) return 1.0;
    if (ph < 0.88) return 1.0 - EaseInOut((ph - 0.58) / 0.3);
    return 0.0;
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
        float ang = -6.2831853 * value;
        float2 q = pos.xy - float2(0.0, 0.8);
        float c = cos(ang);
        float s = sin(ang);
        q = float2(q.x * c - q.y * s, q.x * s + q.y * c);
        pos.xy = q + float2(-1.25 + 2.5 * value, 0.8);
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
