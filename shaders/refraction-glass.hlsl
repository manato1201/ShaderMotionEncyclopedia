// 屈折ガラス(背景がずれて見える)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算(霧は含まない)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3 CameraPos;
    float On;
    float3 BaseColor;
    float Ior;
    float3 AccentColor;
    float Bend;
    float3 LightDir;
    float _pad0;
    float3 LightColor;
    float _pad1;
    float3 SkyColor;
    float _pad2;
    float3 GroundColor;
    float _pad3;
};
Texture2D Backdrop : register(t0);
SamplerState BackdropSampler : register(s0);
struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float3 objPos : TEXCOORD0; float3 normalW : TEXCOORD1; float3 posW : TEXCOORD2; float2 uv : TEXCOORD3; };
VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.objPos = v.pos;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    o.uv = v.uv;
    return o;
}
float Hash12(float2 p)
{
    float3 p3 = frac(float3(p.x, p.y, p.x) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return frac((p3.x + p3.y) * p3.z);
}
float Noise2(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash12(i), Hash12(i + float2(1, 0)), u.x),
                lerp(Hash12(i + float2(0, 1)), Hash12(i + float2(1, 1)), u.x), u.y);
}
float Fbm2(float2 p)
{
    float v = 0.0;
    float a = 0.5;
    [unroll]
    for (int i = 0; i < 4; i++) { v += a * Noise2(p); p = p * 2.03 + 17.1; a *= 0.5; }
    return v / 0.9375;
}
float3 EnvColor(float3 d)
{
    float h = d.y * 0.5 + 0.5;
    float3 c = lerp(float3(0.015, 0.016, 0.02), float3(0.10, 0.13, 0.17), pow(h, 1.5));
    c += float3(1.2, 1.1, 0.95) * pow(max(dot(d, normalize(float3(-0.45, 0.75, 0.48))), 0.0), 90.0) * 2.2;
    c += AccentColor * pow(max(dot(d, normalize(float3(0.75, 0.25, -0.4))), 0.0), 24.0) * 0.55;
    c += float3(0.9, 0.9, 0.9) * smoothstep(0.86, 0.98, d.y) * 0.35;
    return c;
}
float3 SpecGGX(float3 N, float3 V, float rough, float3 f0, float useFresnel)
{
    float3 L = LightDir;
    float3 H = normalize(L + V);
    float ndl = saturate(dot(N, L));
    float ndv = max(dot(N, V), 0.001);
    float ndh = saturate(dot(N, H));
    float hdv = saturate(dot(H, V));
    float alpha = max(rough * rough, 0.001);
    float alpha2 = alpha * alpha;
    float denom = ndh * ndh * (alpha2 - 1.0) + 1.0;
    float D = alpha2 / max(3.14159265 * denom * denom, 1e-6);
    float k = alpha * 0.5;
    float G = (ndl / (ndl * (1.0 - k) + k)) * (ndv / (ndv * (1.0 - k) + k));
    float3 F = lerp(f0, float3(1.0, 1.0, 1.0), pow(1.0 - hdv, 5.0) * useFresnel);
    return D * G * F / max(4.0 * ndv * ndl, 0.001) * ndl * LightColor;
}
float3 Shade(float3 albedo, float3 N, float3 V, float rough, float metal, float3 f0, float useFresnel)
{
    float ndl = saturate(dot(N, LightDir));
    float ndv = saturate(dot(N, V));
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 diffuse = albedo * (1.0 - metal) * (ambient + LightColor * ndl) / 3.14159265;
    float3 spec = SpecGGX(N, V, rough, f0, useFresnel);
    float3 envF = lerp(f0, float3(1.0, 1.0, 1.0), pow(1.0 - ndv, 5.0) * useFresnel);
    float3 env = EnvColor(reflect(-V, N)) * envF * (1.0 - rough * 0.8) * 0.7;
    return diffuse + spec + env;
}
float3 ApplyTbn(float3 N, float3 posW, float2 uv, float3 n)
{
    float3 dpdx = ddx(posW);
    float3 dpdy = ddy(posW);
    float2 duvdx = ddx(uv);
    float2 duvdy = ddy(uv);
    float3 dp2perp = cross(dpdy, N);
    float3 dp1perp = cross(N, dpdx);
    float3 T = dp2perp * duvdx.x + dp1perp * duvdy.x;
    float3 B = dp2perp * duvdx.y + dp1perp * duvdy.y;
    float inv = rsqrt(max(max(dot(T, T), dot(B, B)), 1e-12));
    float3x3 tbn = float3x3(T * inv, B * inv, N);
    return mul(n, tbn);
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 objPos = i.objPos;
    float3 posW = i.posW;
    float2 uv = i.uv;
    float onF = On;
    float3 albedo = BaseColor;
    float rough = 0.45;
    float metal = 0.0;
    float3 f0 = float3(0.04, 0.04, 0.04);
    float useFresnel = 1.0;
    float3 emissive = float3(0.0, 0.0, 0.0);
    float3 addCol = float3(0.0, 0.0, 0.0);
    float alphaOut = 1.0;
    bool custom = false;
    float3 customCol = float3(0.0, 0.0, 0.0);

  // 球の中を通って反対側から出るときにも曲がるので、像は上下左右が入れ替わる
  float3 inside = refract(-V, N, 1.0 / Ior);
  float chord = -2.0 * 0.62 * dot(inside, N);
  float3 exitP = posW + inside * chord;
  float3 exitN = normalize(N + inside * chord / 0.62);
  float3 outDir = refract(inside, -exitN, Ior);
  if (dot(outDir, outDir) < 0.5) outDir = inside;
  float3 dir = normalize(lerp(-V, outDir, onF * Bend));
  float3 from = lerp(posW, exitP, onF);
  float tHit = (-1.35 - from.z) / min(dir.z, -0.05);
  float3 hit = from + dir * max(tHit, 0.0);
    float2 buv = hit.xy / float2(4.4, 2.6) + float2(0.5, 0.10);
    float3 behind = Backdrop.Sample(BackdropSampler, buv).rgb;
    float ndv = saturate(dot(N, V));
    float f0v = pow((Ior - 1.0) / (Ior + 1.0), 2.0);
    float fres = lerp(f0v, 1.0, pow(1.0 - ndv, 5.0));
    float3 refl = EnvColor(reflect(-V, N)) + SpecGGX(N, V, 0.06, float3(f0v, f0v, f0v), 1.0);
    custom = true;
    customCol = lerp(behind * 1.05, refl, saturate(fres));
    if (!custom && metal > 0.0 && all(f0 == float3(0.04, 0.04, 0.04))) f0 = lerp(float3(0.04, 0.04, 0.04), albedo, metal);
    float3 col = custom ? customCol : Shade(albedo, N, V, rough, metal, f0, useFresnel) + emissive + addCol;
    return float4(col, alphaOut);
}
