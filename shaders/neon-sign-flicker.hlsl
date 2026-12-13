// ネオン管のちらつき(点滅の不調)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。消灯の時刻の表で明るさを決め、看板の中心からの距離で反射の届き方を出す。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightMove : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float   Loop;
    float3  SignPos;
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
  float ph = Time - Loop * floor(Time / Loop);
  float level = 0.94 + 0.06 * sin(6.2831853 * 13.0 * Time);
  level *= 1.0 - 0.92 * smoothstep(1.14, 1.2, ph) * (1.0 - smoothstep(1.32, 1.4, ph));
  level *= 1.0 - 0.85 * smoothstep(2.94, 3.0, ph) * (1.0 - smoothstep(3.06, 3.14, ph));
  level *= 1.0 - 0.92 * smoothstep(4.44, 4.5, ph) * (1.0 - smoothstep(4.56, 4.64, ph));
  level *= 1.0 - 0.6 * smoothstep(5.34, 5.4, ph) * (1.0 - smoothstep(5.46, 5.54, ph));
  float3 toP = i.world - SignPos;
  float dist = length(toP);
  float att = 1.0 / (1.0 + 0.35 * dist * dist);
  float ndl = max(dot(n, -toP / max(dist, 0.001)), 0.0);
  float3 neon = float3(0.25, 0.85, 0.78);
  float3 col = float3(0.8, 0.78, 0.74) * (Ambient + 0.25 * ndl * att) + neon * level * att * (0.35 + 0.65 * ndl) * 1.4;
    return float4(col, 1.0);
}
