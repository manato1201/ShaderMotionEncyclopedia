// ジャイロの歳差(トルクで軸が回る)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 円盤は自転し、軸はトルクに直角な向きへ歳差で回る。Ω = τ / (I·ω)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
    float Arm;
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
    float spin = 12.5663706 * t + i / Count * 6.2831853;
    float3 local = float3(Arm, cos(spin) * 0.36, sin(spin) * 0.36);
    float prec = 6.2831853 * t / Loop;
    float cp = cos(prec), sp = sin(prec);
    return float3(cp * local.x + sp * local.z, 1.35 + local.y, -sp * local.x + cp * local.z);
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
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(0.25, 0.85, 0.78), i.frac);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
