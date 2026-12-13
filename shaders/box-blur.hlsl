// ボックスぼかし(均等な平均)(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。受け取る絵は線形の HDR。全画面の三角形(SV_VertexID から作る)で描く想定。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

Texture2D    SceneTex    : register(t0);
SamplerState LinearClamp : register(s0);

cbuffer PostParams : register(b0)
{
    float2 Res;
    float RadiusPx;
    float Amount;
    float EffectOn;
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
    float3 c = SceneTex.SampleLevel(LinearClamp, i.uv, 0).rgb;
    if (EffectOn > 0.5)
    {
        float2 px = 1.0 / Res;
        float3 sum = 0.0;
        float n = 0.0;
        [loop]
        for (int y = -6; y <= 6; y++)
        {
            [loop]
            for (int x = -6; x <= 6; x++)
            {
                if ((float)abs(x) > RadiusPx || (float)abs(y) > RadiusPx) continue;
                sum += SceneTex.SampleLevel(LinearClamp, i.uv + float2((float)x, (float)y) * px, 0).rgb;
                n += 1.0;
            }
        }
        c = lerp(c, sum / max(n, 1.0), Amount);
    }
    return float4(c, 1.0);
}
