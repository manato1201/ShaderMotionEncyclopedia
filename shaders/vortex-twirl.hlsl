// 渦のねじり(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算(霧を含む)。deform 関数が変形の芯で、法線は有限差分で求め直す。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Amount;
    float3   BaseColor;
    float    Strength;
    float3   LineColor;
    float    On;
    float3   LightDir;
    float    FogNear;
    float3   LightColor;
    float    FogFar;
    float3   SkyColor;
    float    _pad0;
    float3   GroundColor;
    float    _pad1;
    float3   FogColor;
    float    _pad2;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    float2 uv     : TEXCOORD0;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 objPos  : TEXCOORD0;
    float2 uv      : TEXCOORD1;
    float3 normalW : TEXCOORD2;
    float3 posW    : TEXCOORD3;
    float  depth   : TEXCOORD4;
};

float3 deform(float3 p)
{
    float r = sqrt(p.x * p.x + p.z * p.z);
  float ang = On > 0.5 ? Amount * Strength * exp(-r * 1.1) : Amount * 0.6;
  float c = cos(ang);
  float s = sin(ang);
  float x = p.x * c + p.z * s;
  float z = -p.x * s + p.z * c;
  p.x = x;
  p.z = z;
  if (On > 0.5) p.y += 0.22 * abs(Amount) * exp(-r * 1.6);
  return p;
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 pd = deform(v.pos);
    float3 helper = abs(v.normal.y) < 0.9 ? float3(0.0, 1.0, 0.0) : float3(1.0, 0.0, 0.0);
    float3 tang = normalize(cross(helper, v.normal));
    float3 bitan = cross(v.normal, tang);
    float eps = 0.01;
    float3 n = normalize(cross(deform(v.pos + tang * eps) - pd, deform(v.pos + bitan * eps) - pd));
    if (dot(n, v.normal) < 0.0) n = -n;

    float4 world = mul(World, float4(pd, 1.0));
    o.pos = mul(ViewProj, world);
    o.objPos = v.pos;
    o.uv = v.uv;
    o.normalW = normalize(mul((float3x3)World, n));
    o.posW = world.xyz;
    o.depth = o.pos.w; // view深度(GLSLの -view.z と同じ)
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 48.0) * 0.25 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);

    float accentMix = 0.0;
    float shade = 1.0;
    float r = sqrt(i.objPos.x * i.objPos.x + i.objPos.z * i.objPos.z);
  float ang = atan2(i.objPos.z, i.objPos.x);
  float band = abs(frac(ang / 6.2831853 * 3.0 + r * 1.4) - 0.5);
  accentMix = 1.0 - smoothstep(0.06, 0.14, band);
  shade = 0.95;

    float3 baseCol = BaseColor * shade;
    float3 col = baseCol * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    col = lerp(col, LineColor * (0.35 + 0.65 * ndl) * 1.5, accentMix);

    float fog = clamp((i.depth - FogNear) / (FogFar - FogNear), 0.0, 1.0);
    col = lerp(col, FogColor, fog);
    return float4(col, 1.0);
}
