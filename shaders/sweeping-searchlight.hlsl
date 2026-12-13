// サーチライトの首振り(光の柱が空を掃く)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。首振りの角度から的を決め、細い円錐と拡散で明るさを出す。光の柱そのものは描かず、照らされた所だけを出す。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightMove : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float   Loop;
    float   AmpDeg;
    float3  SpotPos;
    float   Reach;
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
  float az = radians(AmpDeg) * cos(6.2831853 * Time / Loop);
  float3 target = float3(Reach * sin(az), 0.4, 1.2);
  float3 dir = normalize(target - SpotPos);
  float3 toP = normalize(i.world - SpotPos);
  float cone = smoothstep(cos(radians(Outer)), cos(radians(Inner)), dot(toP, dir));
  float ndl = max(dot(n, -toP), 0.0);
  float3 col = float3(0.84, 0.86, 0.88) * (Ambient + cone * ndl * 1.6) + float3(0.05, 0.06, 0.08) * cone;
    return float4(col, 1.0);
}
