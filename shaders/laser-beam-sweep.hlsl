// レーザーの走査(細い光の線がなぞる)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。着弾点の位置を cos の往復で決め、距離の減衰で光の点を出す。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightMove : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float   Loop;
    float   Amp;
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
  float tx = Amp * cos(6.2831853 * Time / Loop);
  float ty = 1.1 + 0.45 * sin(12.566371 * Time / Loop);
  float3 hit = float3(tx, ty, -1.2);
  float d = length(i.world - hit);
  float glow = exp(-d * d * 5.0);
  float3 L = normalize(float3(0.3, 0.8, 0.5));
  float ndl = max(dot(n, L), 0.0);
  float3 col = float3(0.82, 0.8, 0.76) * (Ambient + 0.18 * ndl) + float3(1.0, 0.22, 0.16) * glow * 1.8 + float3(1.0, 0.9, 0.85) * exp(-d * d * 40.0);
    return float4(col, 1.0);
}
