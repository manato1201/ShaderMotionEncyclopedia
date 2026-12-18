// シールドバリア(HLSL / Shader Model 6.0)
// 人物を包む球面バリアに光弾が当たり、波紋が広がる。off はバリアなしで弾が届く。
// 時間は位相 phase = Time / Loop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CamPos;
    float    Time;
    float    Loop;
    float    On;
    float    Intensity;
    float    FogNear;
    float    FogFar;
    float3   ColorA;
    float    _pad0;
    float3   ColorB;
    float    _pad1;
    float3   LightDir;
    float    _pad2;
    float3   LightColor;
    float    _pad3;
    float3   SkyColor;
    float    _pad4;
    float3   GroundColor;
    float    _pad5;
    float3   FogColor;
    float    _pad6;
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; float2 uv : TEXCOORD0; };
struct VSOut {
    float4 pos : SV_Position;
    float2 uv : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 worldPos : TEXCOORD2;
    float depth : TEXCOORD3;
};
VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.worldPos = world.xyz;
    o.depth = clip.w;
    return o;
}
float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}
float Noise(float2 p)
{
    float2 i = floor(p); float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1, 0)), u.x),
                lerp(Hash21(i + float2(0, 1)), Hash21(i + float2(1, 1)), u.x), u.y);
}
float Fbm(float2 p)
{
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * Noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
    return v;
}
float3 ApplyFog(float3 col, float depth)
{
    float fog = saturate((depth - FogNear) / max(FogFar - FogNear, 0.001));
    return lerp(col, FogColor, fog);
}

float HexLine(float2 p)
{
    p = abs(p);
    float d = max(dot(p, float2(0.8660254, 0.5)), p.y);
    return smoothstep(0.46, 0.5, d);
}
float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float3 N = normalize(i.normalW);
    float3 V = normalize(CamPos - i.worldPos);
    float fres = pow(1.0 - abs(dot(N, V)), 2.4);
    float2 hp = i.uv * float2(28.0, 14.0);
    float2 hc = frac(hp) - 0.5;
    float hex = HexLine(hc) * 0.35;
    float ripple = 0.0;
    float3 hitA = normalize(float3(0.85, 0.35, 0.55));
    float3 hitB = normalize(float3(-0.7, 0.55, 0.6));
    float ageA = fmod(Time - 0.9 + Loop, Loop);
    float ageB = fmod(Time - 2.9 + Loop, Loop);
    float dA = acos(clamp(dot(N, hitA), -1.0, 1.0));
    float dB = acos(clamp(dot(N, hitB), -1.0, 1.0));
    ripple += sin(dA * 34.0 - ageA * 22.0) * exp(-dA * 2.6) * exp(-ageA * 2.8) * step(ageA, 1.2);
    ripple += sin(dB * 34.0 - ageB * 22.0) * exp(-dB * 2.6) * exp(-ageB * 2.8) * step(ageB, 1.2);
    ripple = max(ripple, 0.0);
    float pulse = 0.85 + 0.15 * sin(phase * 2.0);
    float glow = (fres * 1.5 + hex * (0.25 + fres) + ripple * 1.6) * pulse * Intensity;
    float3 col = lerp(ColorB, ColorA, clamp(fres + ripple, 0.0, 1.0)) * glow;
    float alpha = clamp((0.06 + fres * 0.75 + hex * 0.18 + ripple * 0.7) * On, 0.0, 0.95);
    return float4(col * On, alpha);
}
