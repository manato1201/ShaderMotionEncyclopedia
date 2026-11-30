// 空気遠近をピクセルシェーダーで足す(HLSL / Shader Model 6.0)
// 頂点でカメラからの距離 d を求め、色を空の色へ f = 1 − exp(−(σd)²) の割合で混ぜる。
// Time でカメラが前後に寄る(世界を Z に動かす)例。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer AerialPerspective : register(b0)
{
    float4x4 World;
    float4x4 View;
    float4x4 Proj;
    float3   Haze;          // 空と霧の色(線形)
    float    Time;          // 秒
    float3   BaseColor;     // 物の色(線形)
    float    Loop;          // ループの長さ(秒)
    float    Dolly;         // 寄る幅の半分
    float    Density;       // 霧の濃さ σ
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
    float  dist    : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    float4 world = mul(World, float4(v.pos, 1.0));
    world.z += Dolly * (1.0 - cos(6.2831853 * Time / Loop));
    float4 viewPos = mul(View, world);

    VSOut o;
    o.pos = mul(Proj, viewPos);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.dist = length(viewPos.xyz);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 col = BaseColor * (0.18 + 0.82 * ndl);
    float sd = Density * i.dist;
    float f = 1.0 - exp(-sd * sd);
    return float4(lerp(col, Haze, f), 1.0);
}
