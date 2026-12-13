// 移動するスポットライト(光源ごと横へ運ぶ)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。器具の位置を cos の往復で決め、円錐の内外と拡散で明るさを出す。環境光はごく弱くして、光の円へ目を集める。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightMove : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float   Loop;
    float   Amp;
    float   SpotY;
    float   SpotZ;
    float   Inner;
    float   Outer;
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
  float sx = Amp * cos(6.2831853 * Time / Loop);
  float3 spotPos = float3(sx, SpotY, SpotZ);
  float3 dir = normalize(float3(sx, 0.6, -0.4) - spotPos);
  float3 toP = normalize(i.world - spotPos);
  float cone = smoothstep(cos(radians(Outer)), cos(radians(Inner)), dot(toP, dir));
  float ndl = max(dot(n, -toP), 0.0);
  float3 col = float3(0.86, 0.83, 0.78) * (Ambient + cone * ndl * 1.5) + float3(0.10, 0.06, 0.02) * cone;
    return float4(col, 1.0);
}
