// モザイク(ピクセル化)(HLSL / Shader Model 6.0)
// GLSL 版と同じ座標の丸めで、升目の中心の色を読む。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Params : register(b0)
{
    float Phase;     // 位相(0..2π でループ)
    float On;        // 比較用: 0 = なし
    float Cells;     // 横方向の升目数(中心値)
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
    float cells = Cells * (1.0 + 0.25 * sin(Phase));
    float2 grid = float2(cells, cells * 0.625);
    float2 uv = (floor(i.uv * grid) + 0.5) / grid;
    float3 col = Scene.Sample(SceneSampler, lerp(i.uv, uv, On)).rgb;
    return float4(col, 1.0);
}
