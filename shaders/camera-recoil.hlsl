// カメラのリコイルを頂点シェーダーで動かす(HLSL / Shader Model 6.0)
// 跳ね上がり value(0..1 付近)で主役の箱を持ち上げて後ろへ下げる。発砲はループに 4 回。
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

float ValueAt(float ph)
{
    float tt = ph * 6.0;
    float pitch = 0.0;
    [unroll]
    for (int i = 0; i < 4; i++)
    {
        float shot = 0.5 + float(i) * 1.5;
        float dt = tt - shot;
        if (dt >= 0.0 && dt < 1.4)
        {
            pitch += (1.0 - exp(-30.0 * dt)) * exp(-5.5 * dt);
        }
    }
    return pitch;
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
        pos.y += value * 0.55;
        pos.z += value * 0.3;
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
