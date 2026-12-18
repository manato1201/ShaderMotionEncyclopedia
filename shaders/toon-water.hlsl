// トゥーン水(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算を uv 平面で書いた。全画面の三角形で描く想定。Extra = 色の段階数。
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

float Noise2(float2 p)
{
    float2 ip = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(ip), Hash21(ip + float2(1.0, 0.0)), u.x),
                lerp(Hash21(ip + float2(0.0, 1.0)), Hash21(ip + float2(1.0, 1.0)), u.x), u.y);
}

float4 PSMain(VSOut i) : SV_Target
{
    float2 p = (i.uv - 0.5) * float2(5.6, 3.6);
    float depth = clamp(0.25 + i.uv.y * 0.75 - abs(i.uv.x - 0.5) * 0.35, 0.0, 1.0);
    float wave = sin(p.x * 3.1 + TimeSec * 1.5707963) * 0.4
        + sin(p.y * 4.3 - TimeSec * 1.5707963) * 0.35
        + Noise2(p * 2.4 + float2(cos(TimeSec * 0.7853982), sin(TimeSec * 0.7853982)) * 0.45) * 0.6;
    float3 shallow = float3(0.45, 0.85, 0.85);
    float3 mid = float3(0.12, 0.62, 0.78);
    float3 deep = float3(0.03, 0.32, 0.62);
    float3 col = lerp(shallow, mid, smoothstep(0.15, 0.55, depth));
    col = lerp(col, deep, smoothstep(0.55, 0.95, depth));
    col += float3(0.10, 0.14, 0.14) * wave;
    if (EffectOn > 0.5)
    {
        float steps = max(Extra, 2.0);
        float q = floor(clamp(depth + wave * 0.16, 0.0, 0.999) * steps) / (steps - 1.0);
        col = lerp(shallow, mid, smoothstep(0.1, 0.55, q));
        col = lerp(col, deep, smoothstep(0.55, 0.95, q));
        float sparkle = step(0.86, Noise2(p * 6.0 + float2(cos(TimeSec * 0.7853982), sin(TimeSec * 0.7853982)) * 1.2));
        col += float3(0.5, 0.65, 0.65) * sparkle * 0.35;
        float foam = 0.0;
        for (int k = 0; k < 5; k++)
        {
            float fk = float(k);
            float2 rp = float2(sin(fk * 2.4) * 1.5, cos(fk * 1.9) * 0.9);
            float d = length(p - rp);
            float cyc = frac(TimeSec / 8.0 * 2.0 + fk * 0.37);
            float ringR = 0.42 + cyc * 0.55;
            float ring = exp(-pow((d - ringR) / 0.07, 2.0)) * (1.0 - cyc);
            float edge = exp(-pow((d - 0.40) / 0.06, 2.0));
            foam = max(foam, max(ring * 0.8, edge));
        }
        float shore = smoothstep(0.10, 0.02, i.uv.y + Noise2(p * 3.0) * 0.05);
        foam = max(foam, shore * (0.55 + 0.45 * sin(TimeSec * 1.5707963 + p.x * 2.0)));
        col = lerp(col, float3(0.97, 0.99, 1.0), clamp(foam, 0.0, 1.0) * 0.9 * Amount);
    }
    return float4(pow(clamp(col, 0.0, 1.0), 2.2), 1.0);
}
