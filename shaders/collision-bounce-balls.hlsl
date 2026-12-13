// 球の衝突(運動量の受け渡し)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 衝突後の速度は保存則から v1' = 0、v2' = 1.8。位置は衝突の前後で等速運動を切り替える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
    float V1;
    float V2;
};

struct VSIn
{
    float3 pos : POSITION;
    float3 normal : NORMAL;
    uint id : SV_InstanceID;
};

struct VSOut
{
    float4 pos : SV_Position;
    float3 normal : TEXCOORD0;
    float frac : TEXCOORD1;
};

float3 CenterOf(float i, float t)
{
    float x = fmod(t, Loop);
    float tau = x < 2.5 ? x - 1.4 : Loop - x - 1.4;
    if (i < 0.5)
    {
        float px = tau < 0.0 ? -0.2 + V1 * tau : -0.2;
        return float3(px, 0.55, 0.0);
    }
    if (i < 1.5)
    {
        float px = tau < 0.0 ? 0.2 + V2 * tau : 0.2 + 1.8 * tau;
        return float3(px, 0.55, 0.0);
    }
    return float3(-1.8 + (i - 2.0) * 1.2, 0.18, 0.0);
}

VSOut VSMain(VSIn v)
{
    float i = (float)v.id;
    float3 center = CenterOf(i, Time);
    VSOut o;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normal = v.normal;
    o.frac = i / max(Count - 1.0, 1.0);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(1.0, 0.44, 0.38), i.frac);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
