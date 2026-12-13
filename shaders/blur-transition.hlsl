// ぼかし遷移(焦点が溶けて替わる)をポスト処理で(HLSL / Shader Model 6.0)
// 画面全体の三角形を描き、2 つの場面の絵(SceneA・SceneB)から遷移の絵を作る。
// 遷移は 2.0〜4.0s(A→B)と 7.0〜9.0s(B→A)の 2.0s ずつ。入れ替えは真ん中の 3.0s / 8.0s。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer BlurTransition : register(b0)
{
    float Time;      // 秒
    float Loop;      // ループの長さ(秒)。10
    float Aspect;    // 画面の横 / 縦
    float _pad;
};

Texture2D    SceneA : register(t0);
Texture2D    SceneB : register(t1);
SamplerState Linear : register(s0);

struct VSOut
{
    float4 pos : SV_Position;
    float2 uv  : TEXCOORD0;
};

// 頂点バッファなしで画面全体を覆う三角形(頂点番号 0, 1, 2)
VSOut VSMain(uint id : SV_VertexID)
{
    float2 p = float2((id << 1) & 2, id & 2);
    VSOut o;
    o.uv = float2(p.x, 1.0 - p.y);   // テクスチャは上が 0
    o.pos = float4(p * 2.0 - 1.0, 0.0, 1.0);
    return o;
}

float3 SampleScene(bool sceneB, float2 uv)
{
    // D3D のテクスチャは上が 0。ここでは uv をそのまま使う前提
    return sceneB ? SceneB.Sample(Linear, uv).rgb : SceneA.Sample(Linear, uv).rgb;
}

float InOutCubic(float x)
{
    x = saturate(x);
    return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
}

float4 PSMain(VSOut i) : SV_Target
{
    float x = fmod(Time, Loop);
    float p = 0.0;
    float dir = 0.0;                       // 1 = A→B、-1 = B→A、0 = 遷移の外
    if (x >= 2.0 && x < 4.0) { p = (x - 2.0) / 2.0; dir = 1.0; }
    else if (x >= 7.0 && x < 9.0) { p = (x - 7.0) / 2.0; dir = -1.0; }
    float pe = InOutCubic(p);
    bool sceneB = dir > 0.0 ? p >= 0.5 : dir < 0.0 ? p < 0.5 : (x >= 4.0 && x < 7.0);
    float mixv = dir > 0.0 ? pe : dir < 0.0 ? 1.0 - pe : (sceneB ? 1.0 : 0.0);
    float amount = dir == 0.0 ? 0.0 : sin(3.14159265 * p);

    float2 uv = i.uv;
    float2 ndc = float2(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);
    float2 k = float2(Aspect, 1.0);
    float3 colA = SceneA.Sample(Linear, uv).rgb;
    float3 colB = SceneB.Sample(Linear, uv).rgb;
    float3 sceneCol = sceneB ? colB : colA;
    float3 accent = float3(0.604, 0.549, 1.0);

    float2 dd = float2(0.012, 0.0192) * amount;
    float3 col = sceneCol * 0.25;
    col += SampleScene(sceneB, uv + float2(dd.x, 0.0)) * 0.125;
    col += SampleScene(sceneB, uv - float2(dd.x, 0.0)) * 0.125;
    col += SampleScene(sceneB, uv + float2(0.0, dd.y)) * 0.125;
    col += SampleScene(sceneB, uv - float2(0.0, dd.y)) * 0.125;
    col += SampleScene(sceneB, uv + dd) * 0.0625;
    col += SampleScene(sceneB, uv - dd) * 0.0625;
    col += SampleScene(sceneB, uv + float2(dd.x, -dd.y)) * 0.0625;
    col += SampleScene(sceneB, uv + float2(-dd.x, dd.y)) * 0.0625;
    return float4(col, 1.0);
}
