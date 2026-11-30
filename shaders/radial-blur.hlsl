// 放射状のぼかし(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算: 中心へ向かう向きに沿って Samples 点を読み、平均する。中心から遠いほど読む幅が長い。
// ループの中では勾配を使う Sample を避け、SampleLevel で読む(可変回数のループで警告にならないように)。
// 全画面の三角形(SV_VertexID から作る)で描く想定。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

Texture2D    SceneTex    : register(t0);
SamplerState LinearClamp : register(s0);

cbuffer PostParams : register(b0)
{
    float2 Center;       // ぼかしの中心(uv)
    float  Strength;     // 読む幅(中心までの距離に対する割合)
    float  Samples;      // 読む点の数(2..32)
    float  BlurOn;       // 0 = ぼかしなし
    float3 _pad0;
};

struct VSOut
{
    float4 pos : SV_Position;
    float2 uv  : TEXCOORD0;
};

VSOut VSMain(uint id : SV_VertexID)
{
    VSOut o;
    float2 uv = float2((id << 1) & 2, id & 2);
    o.pos = float4(uv * float2(2.0, -2.0) + float2(-1.0, 1.0), 0.0, 1.0);
    o.uv = uv;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 c;
    if (BlurOn > 0.5 && Strength > 0.0)
    {
        float n = clamp(Samples, 2.0, 32.0);
        float2 toCenter = Center - i.uv;
        float3 sum = 0.0;
        [loop]
        for (int k = 0; k < 32; k++)
        {
            if ((float)k >= n) break;
            float t = (float)k / (n - 1.0);
            sum += SceneTex.SampleLevel(LinearClamp, i.uv + toCenter * Strength * t, 0).rgb;
        }
        c = sum / n;
    }
    else
    {
        c = SceneTex.SampleLevel(LinearClamp, i.uv, 0).rgb;
    }
    return float4(c, 1.0);
}
