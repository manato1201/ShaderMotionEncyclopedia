// 崩れる壁(遅れの伝播)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// れんがの遅れは衝撃点からの距離 / 伝播速度。遅れた分だけ落下の開始がずれる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
    float Speed;
    float Gravity;
};

struct VSIn
{
    float3 pos : POSITION;
    float3 normal : NORMAL;
    uint id : SV_InstanceID;
};

struct VSOut
{
    float4 pos : SV_Position;
    float3 normal : TEXCOORD0;
    float frac : TEXCOORD1;
};

float3 CenterOf(float i, float t)
{
    float col = fmod(i, 8.0);
    float row = floor(i / 8.0);
    float offset = fmod(row, 2.0) * 0.21;
    float hx = (col - 3.5) * 0.42 + offset - 0.105;
    float hy = 0.105 + row * 0.21;
    float x = fmod(t, Loop);
    float tau = x - 0.7;
    float dist = length(float2(hx + 1.7, hy - 0.1));
    float tt = tau - dist / Speed;
    if (tt <= 0.0) return float3(hx, hy, 0.0);
    float restY = 0.105 + frac(sin(i * 3.0 * 127.1) * 43758.5453) * 0.16;
    float fall = sqrt(2.0 * max(hy - restY, 0.01) / Gravity);
    float y = max(hy - 0.5 * Gravity * min(tt, fall) * min(tt, fall), restY);
    float u = min(tt / fall, 1.0);
    float3 p = float3(hx + 0.45 * u, y, 0.0);
    return lerp(p, float3(hx, hy, 0.0), smoothstep(5.4, 6.6, x));
}

VSOut VSMain(VSIn v)
{
    float i = (float)v.id;
    float3 center = CenterOf(i, Time);
    VSOut o;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normal = v.normal;
    o.frac = i / max(Count - 1.0, 1.0);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(1.0, 0.69, 0.34), i.frac);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
