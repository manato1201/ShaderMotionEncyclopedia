// ばねの連鎖を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// SV_InstanceID から何番目かを知って変位を決める。1 回の描画呼び出しで 7 個を描ける。
// 変位は 0.42·0.88^i·sin(2π(t/2 - i·0.22/2))。隣へ行くほど遅れて、小さく揺れる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer SpringChain : register(b0)
{
    float4x4 ViewProj;
    float    Time;       // 秒
    float    Count;      // 個数
    float    Spacing;    // 並びの間隔
    float    Period;     // 揺れの周期(秒)
    float    Amplitude;  // 先頭の振幅
    float    Delay;      // 隣への遅れ(秒)
    float    Decay;      // 1 個ごとの振幅の減衰
};

struct VSIn
{
    float3 pos    : POSITION;   // 球(中心が原点)
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos    : SV_Position;
    float3 normal : TEXCOORD0;
    float  index  : TEXCOORD1;
    float  offset : TEXCOORD2;
};

VSOut VSMain(VSIn v)
{
    float i = (float)v.id;
    float offset = Amplitude * pow(Decay, i)
        * sin(6.2831853 * (Time / Period - i * Delay / Period));
    float3 center = float3((i - (Count - 1.0) * 0.5) * Spacing, 0.75 + offset, 0.0);

    VSOut o;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normal = v.normal;
    o.index = i / max(Count - 1.0, 1.0);
    o.offset = offset / Amplitude;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.25, 0.85, 0.78), float3(0.89, 0.87, 0.84), i.index);
    baseCol = lerp(baseCol, float3(1.0, 0.69, 0.34), max(i.offset, 0.0) * 0.45);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
