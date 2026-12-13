// 球面調和のライトプローブ(SH)(HLSL / Shader Model 6.0)
// GLSL と同じ計算(霧を含む)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    On;
    float3   BaseColor;
    float    Exposure;
    float    Band2;
    float    ProbeAngle;
    float    _padRow0;
    float3   LightDir;
    float    _padLightDir;
    float3   LightColor;
    float    _padLightColor;
    float3   SkyColor;
    float    _padSky;
    float3   GroundColor;
    float    _padGround;
    float3   FogColor;
    float    FogNear;
    float    FogFar;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos      : SV_Position;
    float3 normalW  : TEXCOORD0;
    float3 posW     : TEXCOORD1;
    float3 local    : TEXCOORD2;
    float3 tangentW : TEXCOORD3;
    float  depth    : TEXCOORD4;

};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    o.local = v.pos;
    o.tangentW = normalize(mul((float3x3)World, float3(0.0, 1.0, 0.0)));
    o.depth = o.pos.w;

    return o;
}

static const float PI = 3.14159265;

float3 evalSH(float3 n, float band2) {
  float3 c0 = float3(0.32, 0.34, 0.38);
  float3 c1 = float3(0.30, 0.16, 0.02);
  float3 c2 = float3(0.05, 0.12, 0.22);
  float3 c3 = float3(0.02, 0.10, 0.16);
  float3 c4 = float3(0.05, 0.03, 0.0);
  float3 c5 = float3(0.0, 0.04, 0.05);
  float3 c6 = float3(-0.06, -0.04, -0.02);
  float3 c7 = float3(0.03, 0.02, 0.0);
  float3 c8 = float3(0.08, 0.04, -0.03);
  float3 e = c0 + c1 * n.x + c2 * n.y + c3 * n.z;
  e += band2 * (c4 * n.x * n.y + c5 * n.y * n.z + c6 * (3.0 * n.z * n.z - 1.0)
    + c7 * n.x * n.z + c8 * (n.x * n.x - n.y * n.y));
  return max(e, float3(0.0, 0.0, 0.0));
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 uBaseColor = BaseColor;
    float uExposure = Exposure;
    float uBand2 = Band2;
    float uProbeAngle = ProbeAngle;
    float uOn = On;
    float3 uLightDir = LightDir;
    float3 uLightColor = LightColor;
    float3 uSkyColor = SkyColor;
    float3 uGroundColor = GroundColor;
    float3 uFogColor = FogColor;
    float uFogNear = FogNear;
    float uFogFar = FogFar;
    float3 vPosW = i.posW;
    float3 vLocal = i.local;
    float3 vTangentW = i.tangentW;
    float vDepth = i.depth;
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 L = normalize(uLightDir);
    float3 H = normalize(L + V);
    float ndl = saturate(dot(N, L));
    float ndv = saturate(dot(N, V));
    float3 amb = lerp(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
    float3 col = uBaseColor * (amb + uLightColor * ndl) / PI;

  float ca = cos(uProbeAngle);
  float sa = sin(uProbeAngle);
  float3 probeN = float3(ca * N.x + sa * N.z, N.y, -sa * N.x + ca * N.z);
  float3 envCol = evalSH(probeN, uBand2) * uExposure;
  float3 probeCol = uBaseColor * envCol * 1.7;
  float3 dirCol = uBaseColor * (amb * 0.3 + uLightColor * ndl) / PI;
  col = lerp(dirCol, probeCol, uOn);

    float fog = saturate((vDepth - uFogNear) / (uFogFar - uFogNear));
    col = lerp(col, uFogColor, fog);
    return float4(col, 1.0);
}
