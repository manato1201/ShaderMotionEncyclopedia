// 光の柱と塵(体積光の筋)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。傾く光の軸からの距離で柱の明るさを出し、軸方向で薄くする。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightMove : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float   Loop;
    float   Ambient;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 world   : TEXCOORD0;
    float3 normalW : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.world = world.xyz;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
  float3 n = normalize(i.normalW);
  float sway = 0.35 * cos(6.2831853 * Time / Loop);
  float3 origin = float3(-1.6, 4.2, -1.0);
  float3 dir = normalize(float3(sway, -1.0, 0.28));
  float3 rel = i.world - origin;
  float along = dot(rel, dir);
  float perp = length(rel - dir * along);
  float shaft = exp(-perp * perp * 1.6) * smoothstep(0.0, 1.6, along) * (1.0 - smoothstep(4.6, 6.6, along));
  float3 L = normalize(float3(-sway, 1.0, -0.28));
  float ndl = max(dot(n, L), 0.0);
  float3 col = float3(0.83, 0.81, 0.77) * (Ambient + 0.14 * ndl) + float3(1.0, 0.82, 0.55) * shaft * (0.35 + 0.65 * ndl) * 1.5;
    return float4(col, 1.0);
}
