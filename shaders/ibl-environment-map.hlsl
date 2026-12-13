// IBL(環境マップによる照明)(HLSL / Shader Model 6.0)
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
    float    Roughness;
    float    Metalness;
    float    EnvStrength;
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

float3 envColor(float3 dir, float rough) {
  float horizon = smoothstep(-0.25, 0.08, dir.y);
  float3 ground = float3(0.05, 0.045, 0.04);
  float3 sky = lerp(float3(0.55, 0.42, 0.30), float3(0.16, 0.30, 0.48), smoothstep(0.0, 0.75, dir.y));
  float3 sharp = lerp(ground, sky, horizon);
  float3 sunDir = normalize(float3(-0.55, 0.62, 0.45));
  float sun = pow(max(dot(dir, sunDir), 0.0), 220.0) * 3.0;
  float band = smoothstep(0.55, 0.75, dir.x) * smoothstep(0.35, 0.05, abs(dir.y - 0.22));
  sharp += float3(1.0, 0.92, 0.80) * sun + float3(0.9, 0.95, 1.0) * band * 0.8;
  float3 blurred = lerp(ground, lerp(float3(0.42, 0.36, 0.30), float3(0.24, 0.34, 0.46), smoothstep(-0.2, 0.8, dir.y)), horizon);
  return lerp(sharp, blurred, clamp(rough * 1.6, 0.0, 1.0));
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 uBaseColor = BaseColor;
    float uRoughness = Roughness;
    float uMetalness = Metalness;
    float uEnvStrength = EnvStrength;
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

  float3 reflDir = reflect(-V, N);
  float3 env = envColor(reflDir, uRoughness) * uEnvStrength * uOn;
  float3 f0 = lerp(float3(0.04, 0.04, 0.04), uBaseColor, uMetalness);
  float3 fres = f0 + (1.0 - f0) * pow(1.0 - ndv, 5.0);
  float3 diffuse = uBaseColor * (1.0 - uMetalness) * (amb * 0.3 + uLightColor * ndl) / PI;
  float directSpec = pow(max(dot(N, H), 0.0), 64.0) * 0.4 * smoothstep(0.0, 0.08, ndl);
  col = diffuse + env * fres + uLightColor * directSpec * (1.0 - uMetalness * 0.6);

    float fog = saturate((vDepth - uFogNear) / (uFogFar - uFogNear));
    col = lerp(col, uFogColor, fog);
    return float4(col, 1.0);
}
