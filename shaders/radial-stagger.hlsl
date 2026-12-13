// 中心から広がる時間差を頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// World 行列からモデルの原点(物の中心)を取り、中心までの距離に比例した遅れで頂点を持ち上げる。
//   遅れ = 距離 × DelayPerUnit
//   高さ = Amplitude · (0.5 − 0.5·cos(2π(Time − 遅れ) / Loop))
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer RadialStagger : register(b0)
{
    float4x4 World;
    float4x4 View;
    float4x4 Proj;
    float    Time;          // 秒
    float    Loop;          // 周期(秒)
    float    DelayPerUnit;  // 距離 1 単位あたりの遅れ(秒)
    float    Amplitude;     // 上下動の振幅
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
    float  lift01  : TEXCOORD1;   // 高さの割合 0..1(色に使う)
};

VSOut VSMain(VSIn v)
{
    float3 center = mul(World, float4(0, 0, 0, 1)).xyz;
    float dist = length(center.xz);
    float delay = dist * DelayPerUnit;
    float phase = (Time - delay) / Loop;
    float lift01 = 0.5 - 0.5 * cos(6.2831853 * phase);

    float4 world = mul(World, float4(v.pos, 1.0));
    world.y += Amplitude * lift01;

    VSOut o;
    o.pos = mul(Proj, mul(View, world));
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.lift01 = lift01;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 base = lerp(float3(0.55, 0.53, 0.49), float3(0.25, 0.85, 0.78), i.lift01);
    float3 col = base * (0.25 + 0.85 * ndl);
    return float4(col, 1.0);
}
