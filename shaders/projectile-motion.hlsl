// 放物運動(投げた物の軌跡)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 水平は等速 x = vx·τ、垂直は y = vy·τ − ½·g·τ²。重ねると放物線になる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
    float Speed;
    float Angle;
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

float2 FlightAt(float tau)
{
    float vx = Speed * cos(Angle);
    float vy = Speed * sin(Angle);
    float flight = 2.0 * vy / Gravity;
    float x = clamp(tau, 0.0, flight);
    return float2(vx * x, vy * x - 0.5 * Gravity * x * x);
}

float3 CenterOf(float i, float t)
{
    float x = fmod(t, Loop);
    float vx = Speed * cos(Angle);
    float vy = Speed * sin(Angle);
    float flight = 2.0 * vy / Gravity;
    float range = vx * flight;
    if (i < 0.5)
    {
        float2 s = FlightAt(x - 0.5);
        float back = smoothstep(2.4, 3.5, x);
        s *= 1.0 - back;
        return float3(-range * 0.5 + s.x, 0.35 + s.y, 0.0);
    }
    float2 d = FlightAt(flight * i / Count);
    return float3(-range * 0.5 + d.x, 0.35 + d.y, 0.0);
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
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(0.25, 0.85, 0.78), i.frac);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
