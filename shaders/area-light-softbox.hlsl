// 面光源(ソフトボックス)の柔らかい光(HLSL / Shader Model 6.0)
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
    float    _padBase;
    float3   AccentColor;
    float    Width;
    float    Intensity;
    float3   RectCenter;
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

const float PI = 3.14159265;


float4 PSMain(VSOut i) : SV_Target
{
    float3 uBaseColor = BaseColor;
    float3 uAccentColor = AccentColor;
    float uWidth = Width;
    float uIntensity = Intensity;
    float3 uRectCenter = RectCenter;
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

  float2 halfSize = float2(uWidth * 0.5, 0.55);
  float3 closest = float3(
    clamp(vPosW.x, uRectCenter.x - halfSize.x, uRectCenter.x + halfSize.x),
    clamp(vPosW.y, uRectCenter.y - halfSize.y, uRectCenter.y + halfSize.y),
    uRectCenter.z);
  float3 repPoint = lerp(uRectCenter, closest, uOn);
  float3 toLight = repPoint - vPosW;
  float dist = length(toLight);
  float3 lp = toLight / max(dist, 0.001);
  float ndlP = max(dot(N, lp), 0.0);
  float area = uWidth * 1.1;
  float solid = area * max(lp.z, 0.0) / (dist * dist + area * 0.25);
  float atten = lerp(uIntensity / (dist * dist + 0.04) * 0.55, uIntensity * solid, uOn);
  float3 halfP = normalize(lp + V);
  float spec = pow(max(dot(N, halfP), 0.0), 18.0) * atten;
  col = uBaseColor * (amb * 1.0 + uAccentColor * ndlP * atten)
    + uAccentColor * spec * smoothstep(0.0, 0.08, ndlP);

    float fog = saturate((vDepth - uFogNear) / (uFogFar - uFogNear));
    col = lerp(col, uFogColor, fog);
    return float4(col, 1.0);
}
