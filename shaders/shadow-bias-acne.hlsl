// 影のバイアスとアクネ(縞の除去)(HLSL / Shader Model 6.0)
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
    float    Bias;
    float    Texel;
    float3   OccCenter;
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

float sphereShadow(float3 p, float3 center, float radius, float3 lightDir) {
  float3 toCenter = center - p;
  float tca = dot(toCenter, lightDir);
  if (tca < 0.0) return 0.0;
  float d2 = dot(toCenter, toCenter) - tca * tca;
  return d2 < radius * radius ? 1.0 : 0.0;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 uBaseColor = BaseColor;
    float uBias = Bias;
    float uTexel = Texel;
    float3 uOccCenter = OccCenter;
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

  // on では右半分(x>0)だけにバイアスを入れ、左半分の縞と並べて比べる図にする
  float bias = uBias * uOn * step(0.0, vPosW.x);
  float3 tang1 = normalize(cross(float3(0.0, 1.0, 0.0), L));
  float3 tang2 = cross(L, tang1);
  float2 uvLight = float2(dot(vPosW, tang1), dot(vPosW, tang2));
  float2 texelCenter = (floor(uvLight / uTexel) + 0.5) * uTexel;
  float planeD = dot(N, vPosW);
  float denomNL = max(dot(L, N), 0.05);
  float depthCenter = (planeD - texelCenter.x * dot(tang1, N) - texelCenter.y * dot(tang2, N)) / denomNL;
  float stored = depthCenter;
  float depthHere = dot(vPosW, L);
  float acne = depthHere + bias < stored ? 1.0 : 0.0;
  float castShadow = sphereShadow(vPosW + L * bias * 0.6, uOccCenter, 0.55, L);
  float shadow = max(acne, castShadow);
  col = uBaseColor * (amb * 0.35 + uLightColor * ndl * (1.0 - shadow * 0.85)) / PI;

    float fog = saturate((vDepth - uFogNear) / (uFogFar - uFogNear));
    col = lerp(col, uFogColor, fog);
    return float4(col, 1.0);
}
