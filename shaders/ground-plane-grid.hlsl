// 地面の格子で距離を刻むをシェーダーで再現する(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。Time で横揺れと往復の位相 cyc が進み、奥行きの割合 dt で手がかりを付ける。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer DepthCue : register(b0)
{
    float4x4 ViewProj;
    float4x4 World;
    float    Time;          // 秒
    float    Loop;          // ループの長さ(秒)
    float    Spacing;       // 並びの間隔
    float3   Base;          // 基本の色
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
    float3 world   : TEXCOORD1;
    float  depth   : TEXCOORD2;
    float  idx     : TEXCOORD3;
    float  cyc     : TEXCOORD4;
};

VSOut VSMain(VSIn v)
{
    float cyc = 0.5 - 0.5 * cos(6.2831853 * Time / Loop);
    float3 world = mul(World, float4(v.pos, 1.0)).xyz;
    float idx = clamp(-world.z / 1.7, 0.0, 6.0);
    
    world.x += 0.35 * cos(6.2831853 * Time / Loop);
    VSOut o;
    o.pos = mul(ViewProj, float4(world, 1.0));
    o.normalW = v.normal;
    o.world = world;
    o.depth = 6.0 - world.z;
    o.idx = idx;
    o.cyc = cyc;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 worldPos = i.world;
    float idx = i.idx;
    float cyc = i.cyc;
    float dt = saturate((i.depth - 6.0) / 11.0);
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 col = Base * (0.22 + 0.78 * ndl);
    float lx = smoothstep(0.46, 0.5, abs(frac(worldPos.x) - 0.5)); // 縦線 1.0 間隔
    float lz = smoothstep(0.48, 0.5, abs(frac(worldPos.z / 2.0) - 0.5)); // 横線 2.0 間隔
    float lineV = max(lx, lz) * step(worldPos.y, 0.05);
    col = lerp(col, float3(0.25, 0.85, 0.78), lineV);
    col *= 1.0 - 0.35 * dt;
    return float4(col, 1.0);
}
