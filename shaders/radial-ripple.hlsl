// 中心から広がる波紋を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// SV_InstanceID から格子の位置を求め、中心からの距離 r で遅らせて減衰させた高さを足す。
//   h(r, t) = A · e^(−r / D) · sin(2π · (t / T − r / λ))
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer RadialRipple : register(b0)
{
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Count;         // 1 辺の本数
    float    Spacing;       // 間隔
    float    Amplitude;     // 振れ幅 A
    float    Wavelength;    // 波長 λ
    float    Period;        // 周期 T(秒)
    float    Decay;         // 減衰の距離 D
    float    BaseHeight;    // 止まっているときの高さ
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos    : SV_Position;
    float3 normal : TEXCOORD0;
    float  lift   : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    float k = (float)v.id;
    float halfW = (Count - 1.0) * Spacing * 0.5;
    float2 cell = float2(fmod(k, Count), floor(k / Count)) * Spacing - halfW;
    float r = length(cell);
    float h = Amplitude * exp(-r / Decay) * sin(6.2831853 * (Time / Period - r / Wavelength));
    float3 center = float3(cell.x, BaseHeight + h, cell.y);

    VSOut o;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normal = v.normal;
    o.lift = saturate(h / Amplitude);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.55, 0.58, 0.61), float3(0.25, 0.85, 0.78), i.lift);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
