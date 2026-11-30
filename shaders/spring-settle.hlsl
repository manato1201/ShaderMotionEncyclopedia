// ばねで止まる動きを頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 減衰ばねの段階応答を時間だけで計算する。SV_InstanceID ごとに減衰比 ζ を変えて横に並べる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer SpringSettle : register(b0)
{
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループの長さ(秒)
    float    Freq;          // 固有振動数 [Hz]
    float    Rest;          // 止まる位置の高さ
    float    Height;        // 落とし始める高さの差
    float    Count;         // 並べる数
    float    Spacing;       // 間隔
    float    _pad;
};

struct VSIn
{
    float3 pos    : POSITION;   // 球(中心が原点)
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normal  : TEXCOORD0;
    float  damping : TEXCOORD1;
};

float SpringStep(float t, float freq, float zeta)
{
    if (t <= 0.0) return 0.0;
    float w = 6.2831853 * freq;
    float wd = w * sqrt(1.0 - zeta * zeta);
    float e = exp(-zeta * w * t);
    return 1.0 - e * (cos(wd * t) + (zeta * w / wd) * sin(wd * t));
}

VSOut VSMain(VSIn v)
{
    float i = (float)v.id;
    float zeta = 0.15 + 0.15 * i;
    float x = fmod(Time, Loop);
    float back = smoothstep(Loop - 1.0, Loop - 0.2, x);
    float s = SpringStep(x - 0.5, Freq, zeta) * (1.0 - back);
    float3 center = float3((i - (Count - 1.0) * 0.5) * Spacing, Rest + Height * (1.0 - s), 0.0);

    VSOut o;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normal = v.normal;
    o.damping = zeta;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.25, 0.85, 0.78), float3(0.89, 0.87, 0.84), (i.damping - 0.15) / 0.6);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
