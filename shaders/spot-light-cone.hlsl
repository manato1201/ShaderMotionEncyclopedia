// スポットライトの円錐(内角と外角)(HLSL / Shader Model 6.0)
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
    float    InnerDeg;
    float    OuterDeg;
    float    Intensity;
    float    _padRow0;
    float3   LightPos;
    float    _padRow1;
    float3   SpotTarget;
    float    _padRow2;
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
    float uInnerDeg = InnerDeg;
    float uOuterDeg = OuterDeg;
    float uIntensity = Intensity;
    float3 uLightPos = LightPos;
    float3 uSpotTarget = SpotTarget;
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

  float3 toLight = uLightPos - vPosW;
  float dist = length(toLight);
  float3 lp = toLight / max(dist, 0.001);
  float ndlP = max(dot(N, lp), 0.0);
  float atten = uIntensity / (dist * dist + 0.04);
  float3 axis = normalize(uSpotTarget - uLightPos);
  float cosTheta = dot(normalize(vPosW - uLightPos), axis);
  float innerDeg = min(uInnerDeg, uOuterDeg - 1.0);
  float cosInner = cos(innerDeg * PI / 180.0);
  float cosOuter = cos(uOuterDeg * PI / 180.0);
  float cone = smoothstep(cosOuter, cosInner, cosTheta);
  float factor = lerp(1.0, cone, uOn);
  col = uBaseColor * (amb * 0.15 + uAccentColor * ndlP * atten * factor * 0.5);

    float fog = saturate((vDepth - uFogNear) / (uFogFar - uFogNear));
    col = lerp(col, uFogColor, fog);
    return float4(col, 1.0);
}
