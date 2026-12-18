// リロードの手とマガジンの動きを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: SV_InstanceID の 8 点(銃口・銃身・マガジン・両手・ポーチ・落下マガジン)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;
    float    Loop;
    float2   _pad;
};

struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 normalW : TEXCOORD0; float kind : TEXCOORD1; };

float Seg(float t, float a, float b)
{
    float u = saturate((t - a) / (b - a));
    return u * u * (3.0 - 2.0 * u);
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float x = fmod(Time, Loop);
    float tilt = -0.38 * (Seg(x, 1.2, 1.6) - Seg(x, 3.4, 3.9));
    float3 gun = float3(0.38, 1.38, 0.0);
    float3 magWell = float3(0.34, 1.20, 0.0);
    float3 pouch = float3(0.02, 0.98, 0.30);
    float3 handL = float3(0.68, 1.32, 0.03);
    float3 mag = magWell;
    float3 dropped = float3(0.34, -1.0, 0.12);
    if (x >= 1.2 && x < 1.7)
    {
        mag = lerp(magWell, magWell + float3(-0.02, -0.16, 0.02), Seg(x, 1.55, 1.7));
        handL = mag + float3(0.0, 0.05, 0.03);
    }
    else if (x >= 1.7 && x < 2.3)
    {
        float u = (x - 1.7) / 0.6;
        dropped = float3(0.32 + u * 0.06, max(1.04 - 2.94 * u * u, 0.12), 0.04 + u * 0.08);
        mag = float3(0.0, -1.0, 0.0);
        handL = lerp(magWell + float3(0.0, -0.1, 0.05), pouch, Seg(x, 1.8, 2.3));
    }
    else if (x >= 2.3 && x < 2.9)
    {
        dropped = float3(0.38, 0.12, 0.12);
        handL = lerp(pouch, pouch + float3(0.10, 0.10, -0.08), Seg(x, 2.3, 2.9));
        mag = handL + float3(0.02, -0.08, -0.02);
    }
    else if (x >= 2.9 && x < 3.6)
    {
        dropped = float3(0.38, 0.12, 0.12);
        mag = lerp(pouch + float3(0.12, 0.02, -0.10), magWell, Seg(x, 2.9, 3.45));
        handL = mag + float3(-0.02, -0.10, 0.04);
    }
    else if (x >= 3.6 && x < 4.3)
    {
        dropped = float3(0.38, 0.12, 0.12);
        float pull = Seg(x, 3.6, 3.95) - Seg(x, 3.95, 4.2);
        handL = lerp(float3(0.30, 1.44, 0.10), float3(0.10, 1.44, 0.10), pull);
    }
    else if (x >= 4.3)
    {
        dropped = float3(0.38, 0.12, 0.12);
    }
    float3 pts[8];
    pts[0] = gun + float3(cos(tilt), sin(tilt), 0.0) * 0.67;
    pts[1] = gun;
    pts[2] = float3(0.16, 1.28, -0.04);
    pts[3] = mag;
    pts[4] = handL;
    pts[5] = float3(0.16, 1.28, -0.04);
    pts[6] = pouch;
    pts[7] = dropped;
    o.pos = mul(ViewProj, float4(pts[min(v.inst, 7u)] + v.pos, 1.0));
    o.normalW = v.normal;
    o.kind = float(v.inst) / 7.0;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 base = lerp(float3(0.25, 0.30, 0.35), float3(1.0, 0.55, 0.20), i.kind);
    return float4(base * (0.25 + 0.85 * ndl), 1.0);
}
