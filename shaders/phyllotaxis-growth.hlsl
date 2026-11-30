// 葉序のらせんを頂点シェーダーで並べる(HLSL / Shader Model 6.0・インスタンス描画)
// SV_InstanceID 番目の粒を角度 i·φ、半径 c·√(N − i) に置く。N は時間で増える個数。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Phyllotaxis : register(b0)
{
    float4x4 ViewProj;
    float3   Center;     // 円盤の中心
    float    Time;       // 秒
    float    Loop;
    float    MaxCount;   // 粒の最大数
    float    GrowTime;   // 育ちきるまでの秒数
    float    Spacing;    // 半径の係数 c
    float    Angle;      // 1 粒ごとに回す角度(ラジアン。黄金角 ≈ 2.39996)
    float    MinCount;   // 始まりの個数
    float2   _pad;
};

struct VSIn
{
    float3 pos    : POSITION;   // 粒の球(中心が原点)
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos    : SV_Position;
    float3 normal : TEXCOORD0;
    float  rank   : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    float t = Time - Loop * floor(Time / Loop);
    float u = saturate(t / GrowTime);
    float count = lerp(MinCount, MaxCount, 0.5 - 0.5 * cos(3.14159265 * u));
    float i = (float)v.id;
    float m = count - i;
    float scale = m <= 0.0 ? 0.0 : min(1.0, m) * (0.6 + 0.4 * min(1.0, m / 60.0));
    float r = Spacing * sqrt(max(m, 0.0));
    float a = i * Angle;
    float3 p = Center + float3(r * cos(a), r * sin(a), 0.0);

    VSOut o;
    o.pos = mul(ViewProj, float4(p + v.pos * scale, 1.0));
    o.normal = v.normal;
    o.rank = m;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.6, 0.7));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.25, 0.85, 0.78), float3(0.89, 0.87, 0.84), saturate(i.rank / 80.0));
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
