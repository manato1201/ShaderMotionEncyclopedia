// 周辺減光(HLSL / Shader Model 6.0)
// GLSL 版と同じ距離と smoothstep で、縁へ向かって暗くする。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Params : register(b0)
{
    float Phase;     // 位相(0..2π でループ)
    float On;        // 比較用: 0 = なし
    float Radius;    // 減光が始まる距離
    float Soft;      // 境界の柔らかさ
    float Strength;  // 縁での暗さ
    float _pad0;
};

Texture2D Scene : register(t0);
SamplerState SceneSampler : register(s0);

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos : SV_Position;
    float2 uv  : TEXCOORD0;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    o.pos = float4(v.pos.xy, 0.0, 1.0);
    o.uv = v.uv;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 col = Scene.Sample(SceneSampler, i.uv).rgb;
    float2 d = (i.uv - 0.5) * float2(1.25, 1.0);
    float f = smoothstep(Radius, Radius + Soft, length(d));
    float strength = Strength * (0.9 + 0.1 * sin(Phase)) * On;
    col *= 1.0 - strength * f;
    return float4(col, 1.0);
}
