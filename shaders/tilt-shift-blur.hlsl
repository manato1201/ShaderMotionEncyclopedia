// チルトシフト(ミニチュア風ぼかし)(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。受け取る絵は線形の HDR。全画面の三角形(SV_VertexID から作る)で描く想定。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

Texture2D    SceneTex    : register(t0);
SamplerState LinearClamp : register(s0);

cbuffer PostParams : register(b0)
{
    float2 Res;
    float FocusY;
    float Band;
    float BlurPx;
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
    float3 c = SceneTex.SampleLevel(LinearClamp, i.uv, 0).rgb;
    if (EffectOn > 0.5)
    {
        float k = smoothstep(Band, Band + 0.25, abs(i.uv.y - FocusY));
        if (k > 0.001)
        {
            float2 px = (BlurPx * k * 0.5) / Res;
            float3 sum = 0.0;
            float wsum = 0.0;
            [loop]
            for (int y = -2; y <= 2; y++)
            {
                [loop]
                for (int x = -2; x <= 2; x++)
                {
                    float w = exp(-(float)(x * x + y * y) / (2.0 * 1.2 * 1.2));
                    sum += w * SceneTex.SampleLevel(LinearClamp, i.uv + float2((float)x, (float)y) * px, 0).rgb;
                    wsum += w;
                }
            }
            c = lerp(c, sum / wsum, k);
        }
    }
    return float4(c, 1.0);
}
