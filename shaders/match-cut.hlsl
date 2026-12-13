// マッチカット(HLSL / Shader Model 6.0)
// 箱の列を中心のまわりに回し続け、ループの半分で色だけを入れ替える。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer MatchCut : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;   // 秒
    float    Loop;   // ループの長さ(秒)
    float    Spin;   // 回転の速さ(度/秒)
    float    _pad;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float  scene   : TEXCOORD1;
};

VSOut VSMain(VSIn input)
{
    float x = fmod(Time, Loop);
    float a = radians(Spin) * x;
    float c = cos(a);
    float s = sin(a);
    float4 world = mul(World, float4(input.pos, 1.0));
    float2 p = world.xy - float2(0.0, 0.8);
    world.xy = float2(0.0, 0.8) + float2(c * p.x - s * p.y, s * p.x + c * p.y);
    float3 n = normalize(mul((float3x3)World, input.normal));

    VSOut output;
    output.pos = mul(ViewProj, world);
    output.normalW = float3(c * n.x - s * n.y, s * n.x + c * n.y, n.z);
    output.scene = step(Loop * 0.5, x);
    return output;
}

float4 PSMain(VSOut input) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = max(dot(normalize(input.normalW), L), 0.0);
    float3 base = lerp(float3(1.0, 0.69, 0.34), float3(0.25, 0.85, 0.78), input.scene);
    return float4(base * (0.25 + 0.75 * ndl), 1.0);
}
