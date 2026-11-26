// 振り子の波を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// SV_InstanceID から何本目かを知り、時間だけで重りの位置を決める。1 回の描画呼び出しで N 本を描ける。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PendulumWave : register(b0)
{
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // 全部がそろうまでの秒数 T
    float    BaseCycles;    // 1 本目が T 秒で振れる回数 K
    float    Count;         // 本数 N
    float    Spacing;       // 支点の間隔
    float    Longest;       // 1 本目の長さ
    float    Amplitude;     // 振れ幅(ラジアン)
    float    BarY;          // 支点の高さ
};

struct VSIn
{
    float3 pos    : POSITION;   // 重りの球(中心が原点)
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos    : SV_Position;
    float3 normal : TEXCOORD0;
    float  index  : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    float i = (float)v.id;
    float k = BaseCycles + i;
    float len = Longest * pow(BaseCycles / k, 2.0);     // 周期 ∝ √長さ なので 長さ ∝ 1 / k²
    float angle = Amplitude * cos(6.2831853 * k / Loop * Time);
    float3 pivot = float3((i - (Count - 1.0) * 0.5) * Spacing, BarY, 0.0);
    float3 bob = pivot + float3(0.0, -cos(angle), sin(angle)) * len;

    VSOut o;
    o.pos = mul(ViewProj, float4(bob + v.pos, 1.0));
    o.normal = v.normal;
    o.index = i / max(Count - 1.0, 1.0);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.25, 0.85, 0.78), float3(0.89, 0.87, 0.84), i.index);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
