// 窓明かりの移動(太陽の向きで影が滑る)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。太陽の方位で明るい帯を滑らせ、桟の影を帯の切れ目として出す。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightMove : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float   Loop;
    float   AmpDeg;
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
  float3 L = normalize(float3(-0.75, 0.8, 0.35 + 0.6 * sin(az)));
  float ndl = max(dot(n, L), 0.0);
  float q = i.world.x * 0.55 + i.world.z * 0.9 - 2.4 * sin(az) + i.world.y * 0.4;
  float qf = q - floor(q);
  float mullion = smoothstep(0.04, 0.16, abs(qf - 0.5));
  float patch = (1.0 - smoothstep(1.4, 2.6, abs(i.world.x - 2.2 * sin(az)))) * (1.0 - smoothstep(1.2, 2.4, abs(i.world.z + 0.4)));
  float3 col = float3(0.84, 0.82, 0.78) * (Ambient + ndl * (0.15 + patch * mullion * 1.5)) + float3(0.08, 0.05, 0.01) * patch * mullion;
    return float4(col, 1.0);
}
