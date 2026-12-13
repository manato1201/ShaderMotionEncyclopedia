// モーションブラー(動きの尾)(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。受け取る絵は線形の HDR。全画面の三角形(SV_VertexID から作る)で描く想定。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

Texture2D    SceneTex    : register(t0);
SamplerState LinearClamp : register(s0);

cbuffer PostParams : register(b0)
{
    float2 Dir;
    float Velocity;
    float Length;
    float Samples;
    float EffectOn;
    float2 _pad0;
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
    if (EffectOn > 0.5 && abs(Velocity) > 0.01)
    {
        float n = clamp(Samples, 2.0, 24.0);
        float2 trail = -Dir * Length * abs(Velocity);
        float3 sum = 0.0;
        [loop]
        for (int s = 0; s < 24; s++)
        {
            if ((float)s >= n) break;
            float k = (float)s / (n - 1.0);
            sum += SceneTex.SampleLevel(LinearClamp, i.uv + trail * k, 0).rgb;
        }
        c = sum / n;
    }
    else
    {
        c = SceneTex.SampleLevel(LinearClamp, i.uv, 0).rgb;
    }
    return float4(c, 1.0);
}
