// ブルーム(明るい所のにじみ)(HLSL / Shader Model 6.0)
// GLSL 版と同じ抜き出しとぼかしで、明部だけを足す。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Params : register(b0)
{
    float Phase;     // 位相(0..2π でループ)
    float On;        // 比較用: 0 = なし
    float Threshold; // 明部とみなす明るさ
    float Radius;    // ぼかしの半径(UV)
    float Strength;  // 足す強さ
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

float3 Bright(float2 uv)
{
    return max(Scene.Sample(SceneSampler, uv).rgb - Threshold, 0.0);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 col = Scene.Sample(SceneSampler, i.uv).rgb;
    float r = Radius * (1.0 + 0.15 * sin(Phase));
    float3 blur = Bright(i.uv);
    [unroll]
    for (int k = 0; k < 8; k++)
    {
        float a = float(k) * 0.7853982;
        float2 dir = float2(cos(a), sin(a) * 1.6);  // 縦横比 1.6 の板で円になるよう縦を伸ばす
        blur += Bright(i.uv + dir * r);
        blur += Bright(i.uv + dir * r * 2.2);
    }
    blur /= 17.0;
    col += blur * Strength * On;
    return float4(col, 1.0);
}
