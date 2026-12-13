// 独楽の歳差(軸が回る)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 縁の点は自転で回り、軸は傾いたまま歳差で円を描く。二つの回転の重ね合わせ。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
    float Tilt;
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
    float spin = 6.2831853 * 3.0 * t + i / Count * 6.2831853;
    float3 local = float3(cos(spin) * 0.34, 0.45, sin(spin) * 0.34);
    float ct = cos(Tilt), st = sin(Tilt);
    float3 tilted = float3(local.x, ct * local.y - st * local.z, st * local.y + ct * local.z);
    float prec = 6.2831853 * t / Loop;
    float cp = cos(prec), sp = sin(prec);
    return float3(cp * tilted.x + sp * tilted.z, 0.6 + tilted.y, -sp * tilted.x + cp * tilted.z);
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
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(0.6, 0.55, 1.0), i.frac);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
