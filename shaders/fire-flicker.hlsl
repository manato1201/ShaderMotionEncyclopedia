// 炎のゆらぎ(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 上へ流れるノイズで輪郭を削り、高さで色を変える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Params : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Rise;
    float Sway;
    float On;
    float Loop;
    float3 _pad;
};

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
    o.pos = mul(ViewProj, mul(World, float4(v.pos, 1.0)));
    o.uv = v.uv;
    return o;
}

float Hash(float2 p)
{
    float3 p3 = frac(float3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return frac((p3.x + p3.y) * p3.z);
}

float ValueNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    float a = lerp(Hash(i), Hash(i + float2(1, 0)), u.x);
    float b = lerp(Hash(i + float2(0, 1)), Hash(i + float2(1, 1)), u.x);
    return lerp(a, b, u.y);
}

float FlameBody(float2 p, float t)
{
    float sway = (ValueNoise(float2(p.y * 3.0, t * 1.4)) - 0.5) * Sway * p.y;
    float x = abs(p.x - 0.5 + sway) * 2.0;
    float n = ValueNoise(float2(p.x * 4.0, p.y * 3.0 - t * Rise));
    n = 0.65 * n + 0.35 * ValueNoise(float2(p.x * 9.0, p.y * 7.0 - t * Rise * 1.7));
    return 1.0 - p.y - x * (0.55 + 0.45 * p.y) + (n - 0.5) * 0.55
    - max(x - 0.18 - p.y * 2.2, 0.0) * 1.8; // 根元はすぼめて丸くする
}

float4 PSMain(VSOut i) : SV_Target
{
    float t = Time * On;
    float2 p = i.uv;
    float tt = fmod(t, Loop);
    // GLSL 版と同じく、1 周前と混ぜてループの頭と尻を一致させる(霧の混合は省く)
    float n = lerp(ValueNoise(float2(p.x * 4.0, p.y * 3.0 - tt * Rise)),
                   ValueNoise(float2(p.x * 4.0, p.y * 3.0 - (tt - Loop) * Rise)), tt / Loop);
    float body = lerp(FlameBody(p, tt), FlameBody(p, tt - Loop), tt / Loop);
    float alpha = smoothstep(0.0, 0.18, body) * smoothstep(0.02, 0.2, p.y);
    if (alpha < 0.004) discard;
  // 外縁は赤、内側は橙、芯だけが黄白
  float3 col = lerp(float3(0.85, 0.2, 0.02), float3(1.0, 0.55, 0.08), smoothstep(0.02, 0.4, body));
  col = lerp(col, float3(1.0, 0.9, 0.62), smoothstep(0.5, 1.0, body) * (1.0 - p.y));
  col *= 0.9 + n * 0.8; // 1 を超える明るさで光らせる
    return float4(col, alpha);
}
