// グーローシェーディング(頂点で光を計算)(HLSL / Shader Model 6.0)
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
    float    Shininess;
    float    SpecStrength;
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
    float3 shade : TEXCOORD5;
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

    float3 nrm = normalize(mul((float3x3)World, v.normal));
    float3 viewDir = normalize(CameraPos - world.xyz);
    float3 halfDir = normalize(normalize(LightDir) + viewDir);
    float vNdl = saturate(dot(nrm, normalize(LightDir)));
    float vSpec = pow(saturate(dot(nrm, halfDir)), Shininess) * SpecStrength;
    o.shade = BaseColor * (0.12 + LightColor * vNdl) / 3.14159265 + LightColor * vSpec * smoothstep(0.0, 0.08, vNdl);
    return o;
}

const float PI = 3.14159265;


float4 PSMain(VSOut i) : SV_Target
{
    float3 uBaseColor = BaseColor;
    float uShininess = Shininess;
    float uSpecStrength = SpecStrength;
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
    float3 vShade = i.shade;
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 L = normalize(uLightDir);
    float3 H = normalize(L + V);
    float ndl = saturate(dot(N, L));
    float ndv = saturate(dot(N, V));
    float3 amb = lerp(uGroundColor, uSkyColor, N.y * 0.5 + 0.5);
    float3 col = uBaseColor * (amb + uLightColor * ndl) / PI;

  float spec = pow(max(dot(N, H), 0.0), uShininess) * uSpecStrength;
  float3 pixelCol = uBaseColor * (amb * 0.3 + uLightColor * ndl) / PI
    + uLightColor * spec * smoothstep(0.0, 0.08, ndl);
  col = lerp(pixelCol, vShade, uOn);

    float fog = saturate((vDepth - uFogNear) / (uFogFar - uFogNear));
    col = lerp(col, uFogColor, fog);
    return float4(col, 1.0);
}
