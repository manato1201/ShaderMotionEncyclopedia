// 水たまりの反射(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: fbm のしきい値で水たまりを作り、ネオン 3 色を縦筋で映し、雨の波紋で揺らす。
// On = 0 では乾いたアスファルトだけになる。時間係数は整数周期でループが一致する。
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
    float    Wet;
    float    Ripple;
    float    FogNear;
    float    FogFar;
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

float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}
float VNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1.0, 0.0)), u.x),
                lerp(Hash21(i + float2(0.0, 1.0)), Hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float Fbm(float2 p)
{
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++)
    {
        v += a * VNoise(p);
        p = p * 2.03 + float2(11.7, 5.3);
        a *= 0.5;
    }
    return v;
}

struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; float3 world : TEXCOORD1; float depth : TEXCOORD2; };

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.world = world.xyz;
    o.depth = clip.w;
    return o;
}

float Ripples(float2 p, float phase)
{
    float2 g = p * 2.6;
    float2 cell = floor(g);
    float2 f = frac(g) - 0.5;
    float rnd = Hash21(cell);
    float2 offs = (float2(Hash21(cell + 7.1), Hash21(cell + 3.7)) - 0.5) * 0.6;
    float age = frac(rnd + phase / TAU * 2.0);
    float d = length(f - offs);
    return exp(-abs(d - age * 0.42) * 34.0) * (1.0 - age) * step(0.35, rnd);
}

float Streak(float2 p, float lx, float phase)
{
    float wob = 0.05 * sin(p.y * 13.0 - phase * 3.0 + lx * 4.0)
              + 0.03 * sin(p.y * 29.0 + phase * 5.0);
    float w = 0.10 + 0.10 * saturate((p.y + 3.0) / 5.0);
    float dx = (p.x - lx + wob) / w;
    return exp(-dx * dx) * exp(-max(p.y + 3.0, 0.0) * 0.34);
}

float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float2 p = i.world.xz;
    float grain = Hash21(floor(p * 42.0));
    float3 asphalt = float3(0.030, 0.032, 0.038) * (0.75 + 0.5 * grain);
    asphalt *= 0.92 + 0.08 * Fbm(p * 1.4);
    float2 joint = abs(frac(p / 1.5) - 0.5);
    asphalt *= 0.55 + 0.45 * smoothstep(0.485, 0.5, max(joint.x, joint.y));
    float thr = lerp(0.70, 0.40, Wet);
    float mask = smoothstep(thr, thr + 0.07, Fbm(p * 0.55 + float2(3.1, 7.7)));
    float2 edge = smoothstep(0.0, 0.06, i.uv) * smoothstep(1.0, 0.94, i.uv);
    mask *= edge.x * edge.y * On;
    float3 viewDir = normalize(CameraPos - i.world);
    float fres = pow(1.0 - max(viewDir.y, 0.0), 2.0);
    float3 water = lerp(float3(0.012, 0.020, 0.034), float3(0.05, 0.09, 0.14), fres);
    water += float3(1.0, 0.25, 0.55) * Streak(p, -2.2, phase) * 0.85;
    water += float3(0.15, 0.95, 0.85) * Streak(p, 0.4, phase) * 0.80;
    water += float3(1.0, 0.62, 0.20) * Streak(p, 2.3, phase) * 0.75;
    water += float3(0.9, 0.95, 1.0) * Ripples(p, phase) * Ripple * 0.20;
    float rim = mask * (1.0 - mask) * 4.0;
    float3 col = lerp(asphalt, water, mask) + float3(0.05, 0.07, 0.09) * rim * 0.35;
    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    return float4(lerp(col, FogColor, fog), 1.0);
}
