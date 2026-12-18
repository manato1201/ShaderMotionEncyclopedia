// 宝石のファセット(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 画面微分(ddx/ddy)でファセットの平らな法線を求め、色分散と閃光を出す。
// On = 0 では滑らかな法線のくすんだ石になる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;
    float    Loop;
    float    On;
    float    Sparkle;
    float    FogNear;
    float    FogFar;
    float3   GemColor;
    float    _pad0;
    float3   LightDir;
    float    _padL;
    float3   LightColor;
    float    _padC;
    float3   SkyColor;
    float    _padS;
    float3   GroundColor;
    float    _padG;
    float3   FogColor;
    float    _padF;
};

static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; };
struct VSOut { float4 pos : SV_Position; float3 world : TEXCOORD0; float3 normalW : TEXCOORD1; float depth : TEXCOORD2; };

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.world = world.xyz;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.depth = clip.w;
    return o;
}

float Hash31(float3 p)
{
    p = frac(p * 0.3183099 + float3(0.1, 0.17, 0.13));
    p *= 17.0;
    return frac(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float3 V = normalize(CameraPos - i.world);
    float3 flatN = normalize(cross(ddx(i.world), ddy(i.world)));
    if (dot(flatN, V) < 0.0) flatN = -flatN;
    float3 N = normalize(lerp(normalize(i.normalW), flatN, On));
    float3 L = normalize(LightDir);
    float3 H = normalize(L + V);
    float ndl = saturate(dot(N, L));
    float spec = pow(saturate(dot(N, H)), 90.0);
    float fres = pow(1.0 - saturate(dot(N, V)), 3.0);
    float3 disp;
    disp.r = pow(saturate(dot(normalize(N + float3(0.06, 0.0, 0.0)), H)), 60.0);
    disp.g = pow(saturate(dot(N, H)), 60.0);
    disp.b = pow(saturate(dot(normalize(N - float3(0.06, 0.0, 0.0)), H)), 60.0);
    float tw = Hash31(floor(flatN * 6.0));
    float glint = pow(0.5 + 0.5 * sin(phase * 3.0 + tw * TAU), 24.0) * step(0.55, tw);
    float3 body = GemColor * (0.25 + 0.75 * ndl);
    body = lerp(body, GemColor * 1.6, fres * 0.7);
    float3 col = body + LightColor * spec * 0.55;
    col += disp * float3(1.0, 0.95, 1.05) * Sparkle * On * 0.8;
    col += glint * Sparkle * On * 1.4;
    col = lerp(col * 0.45 + 0.03, col, On);
    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fog), 1.0);
}
