// 2Dメタボール(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算。全画面の三角形で描く想定。Extra = しきい値。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

Texture2D    SceneTex    : register(t0);
SamplerState LinearClamp : register(s0);

cbuffer PostParams : register(b0)
{
    float TimeSec;
    float Amount;
    float EffectOn;
    float Extra;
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

float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}
float Luma(float3 c) { return dot(c, float3(0.2126, 0.7152, 0.0722)); }

float2 BallPos(float i, float t)
{
    float a = i * 2.399963;
    return float2(0.5 + 0.30 * sin(t * 0.6283185 * (1.0 + fmod(i, 2.0)) + a),
                  0.5 + 0.26 * cos(t * 0.6283185 * (2.0 - fmod(i, 2.0)) + a * 1.7));
}
float BallRadius(float i) { return 0.10 + 0.035 * sin(i * 2.7); }
float3 BallColor(float i)
{
    if (i < 0.5) return float3(0.95, 0.35, 0.30);
    if (i < 1.5) return float3(0.98, 0.65, 0.20);
    if (i < 2.5) return float3(0.35, 0.80, 0.45);
    if (i < 3.5) return float3(0.20, 0.65, 0.95);
    if (i < 4.5) return float3(0.55, 0.40, 0.95);
    return float3(0.95, 0.45, 0.75);
}
float FieldAt(float2 p, float t)
{
    float f = 0.0;
    for (int i = 0; i < 6; i++)
    {
        float fi = float(i);
        float2 d = (p - BallPos(fi, t)) * float2(1.45, 1.0);
        float r = BallRadius(fi);
        f += r * r / max(dot(d, d), 0.0004);
    }
    return f;
}

float4 PSMain(VSOut i) : SV_Target
{
    float t = TimeSec;
    float3 col = lerp(float3(0.03, 0.10, 0.20), float3(0.05, 0.22, 0.34), i.uv.y);
    col += float3(0.10, 0.25, 0.35) * pow(max(0.0, 1.0 - length(i.uv - float2(0.3, 0.85)) * 1.6), 2.0);
    if (EffectOn < 0.5)
    {
        for (int k = 0; k < 6; k++)
        {
            float fk = float(k);
            float2 d = (i.uv - BallPos(fk, t)) * float2(1.45, 1.0);
            float r = BallRadius(fk) * 1.35;
            float m = 1.0 - smoothstep(r - 0.004, r + 0.004, length(d));
            float3 shade = BallColor(fk) * (0.75 + 0.45 * clamp(1.0 - length(d) / max(r, 0.001), 0.0, 1.0));
            col = lerp(col, shade, m);
        }
        return float4(pow(clamp(col, 0.0, 1.0), 2.2), 1.0);
    }
    float f = FieldAt(i.uv, t);
    float edge = 0.06;
    float mask = smoothstep(Extra - edge, Extra + edge, f);
    float3 mixCol = float3(0.0, 0.0, 0.0);
    float wSum = 0.0;
    for (int k = 0; k < 6; k++)
    {
        float fk = float(k);
        float2 d = (i.uv - BallPos(fk, t)) * float2(1.45, 1.0);
        float r = BallRadius(fk);
        float w = r * r / max(dot(d, d), 0.0004);
        mixCol += BallColor(fk) * w;
        wSum += w;
    }
    mixCol /= max(wSum, 0.001);
    float e = 0.006;
    float2 grad = float2(FieldAt(i.uv + float2(e, 0.0), t) - FieldAt(i.uv - float2(e, 0.0), t),
                         FieldAt(i.uv + float2(0.0, e), t) - FieldAt(i.uv - float2(0.0, e), t));
    float3 nrm = normalize(float3(-grad * 0.55, 1.0));
    float spec = pow(max(dot(nrm, normalize(float3(-0.45, 0.55, 0.75))), 0.0), 36.0);
    float rim = smoothstep(Extra + edge, Extra - edge, f) * mask;
    float3 body = mixCol * (0.88 + 0.30 * clamp(f - Extra, 0.0, 1.2));
    body += float3(1.0, 1.0, 1.0) * spec * 0.45 * Amount + mixCol * rim * 0.25;
    col = lerp(col, body, mask);
    return float4(pow(clamp(col, 0.0, 1.0), 2.2), 1.0);
}
