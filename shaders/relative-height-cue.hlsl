// 地面での高さ(遠い物ほど画面の上)をシェーダーで再現する(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。Time で横揺れと往復の位相 cyc が進み、奥行きの割合 dt で手がかりを付ける。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer DepthCue : register(b0)
{
    float4x4 ViewProj;
    float4x4 World;
    float    Time;          // 秒
    float    Loop;          // ループの長さ(秒)
    float    Spacing;       // 並びの間隔(@default 2.0)
    float3   Base;          // 基本の色
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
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
    float idx = (float)v.id;
    float cyc = 0.5 - 0.5 * cos(6.2831853 * Time / Loop);
    float3 center = float3(fmod(idx, 2.0) < 0.5 ? -0.95 : 0.95, 0.55, -idx * Spacing);
    float scale = 1.0;
    
    center.x += 0.35 * cos(6.2831853 * Time / Loop);
    float3 world = center + v.pos * scale;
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
    float cx = fmod(idx, 2.0) < 0.5 ? -0.95 : 0.95;
    float ring = smoothstep(0.05, 0.0, abs(length(worldPos.xz - float2(cx, -idx * 2.0)) - 0.37));
    col = lerp(col, float3(0.25, 0.85, 0.78), ring * step(worldPos.y, 0.4));
    col *= 1.0 - 0.35 * dt;
    return float4(col, 1.0);
}
