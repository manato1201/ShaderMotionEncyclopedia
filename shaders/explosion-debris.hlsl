// 爆発の破片(放射と落下)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 破片は放射状の初速と重力で放物運動する。向きと初速は番号のハッシュで決める。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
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

float Hash(float n)
{
    return frac(sin(n * 127.1 + 311.7) * 43758.5453);
}

float3 CenterOf(float i, float t)
{
    float x = fmod(t, Loop);
    float tau = clamp(x - 1.2, 0.0, 3.0);
    float theta = Hash(i * 3.0 + 1.0) * 6.2831853;
    float up = 0.25 + Hash(i * 3.0 + 2.0) * 0.95;
    float flatAmt = sqrt(max(1.0 - min(up, 1.0) * min(up, 1.0), 0.05));
    float speed = 1.2 + Hash(i * 3.0 + 3.0) * 1.4;
    float3 v = float3(cos(theta) * flatAmt, up, sin(theta) * flatAmt) * speed;
    float land = (v.y + sqrt(v.y * v.y + 2.0 * Gravity * 0.78)) / Gravity;
    float tt = min(tau, land);
    float3 origin = float3(cos(theta) * flatAmt, up, sin(theta) * flatAmt) * 0.14;
    float3 p = origin + v * tt;
    p.y = max(0.85 + origin.y + v.y * tt - 0.5 * Gravity * tt * tt, 0.1);
    float back = smoothstep(4.2, 5.0, x);
    return lerp(p, float3(origin.x, 0.85 + origin.y, origin.z), back);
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
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(1.0, 0.44, 0.38), i.frac);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
