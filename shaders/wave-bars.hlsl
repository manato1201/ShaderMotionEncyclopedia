// 波打つバーの列を頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// バーの原点の x から位相 θ = 2π·Time/Loop − (x/Spacing)·PhaseStep を求め、
// 高さ h = BaseHeight + Amplitude·sin(θ) だけ y を伸ばす。位相差が位置に比例するので、
// 山が列に沿って進んで見える。PhaseStep = 0 なら全本そろって動く。
// バーは高さ 1・底 y=0 の形を前提にする。行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer WaveBars : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // 周期(秒)。この時間で位相が 1 周する
    float    PhaseStep;     // 隣との位相差(ラジアン)。2π/10 = 36°
    float    Spacing;       // 隣との間隔(中心から中心)
    float    BaseHeight;    // 高さの中心
    float    Amplitude;     // 高さの振れ幅(±)
    float2   _pad;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos      : SV_Position;
    float3 normalW  : TEXCOORD0;
    float  height01 : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    float originX = World._m03;   // バーの原点の x(列ベクトルの約束では平行移動は 4 列目)
    float theta = 6.2831853 * Time / Loop - (originX / Spacing) * PhaseStep;
    float h = BaseHeight + Amplitude * sin(theta);

    float3 pos = v.pos;
    pos.y *= h;

    VSOut o;
    o.pos = mul(ViewProj, mul(World, float4(pos, 1.0)));
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.height01 = saturate((h - (BaseHeight - Amplitude)) / (2.0 * Amplitude));
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    // 低いバーは石色、高いバーほど青緑に寄せて、波の形を読めるようにする
    float3 base = lerp(float3(0.55, 0.58, 0.61), float3(0.25, 0.85, 0.78), i.height01);
    float3 col = base * (0.2 + 0.8 * ndl);
    return float4(col, 1.0);
}
