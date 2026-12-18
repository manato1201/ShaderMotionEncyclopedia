// 髪の二重ハイライト(マルシュナー)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 髪の表面反射(R)と内部透過(TT)の2つのローブを、角度のずれた帯として重ねる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「白い帯と色の付いた帯がずれて2本現れる」、On = 0 が「単一のハイライト帯だけになる」。
// 近似の明記: マルシュナーの散乱関数の積分ではなく、R/TT/TRT各ローブを角度位置のずれたガウス帯で表す最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = 白い帯と色の付いた帯がずれて2本現れる / 0 = 単一のハイライト帯だけになる
    float    FogNear;
    float    FogFar;
    float    _pad0;
    float3   LightDir;
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
    float3   FogColor;
    float    _pad5;
};

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos   : SV_Position;
    float2 uv    : TEXCOORD0;
    float  depth : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.depth = clip.w;
    return o;
}

static const float TAU = 6.28318530718;
float hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = frac(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  return lerp(lerp(hash21(i), hash21(i + float2(1.0, 0.0)), u.x),
             lerp(hash21(i + float2(0.0, 1.0)), hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + float2(17.3, 9.1); a *= 0.5; }
  return v;
}
float segd(float2 p, float2 a, float2 b) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
float3 clamp3(float3 c) {
  return float3(clamp(c.x, 0.0, 1.0), clamp(c.y, 0.0, 1.0), clamp(c.z, 0.0, 1.0));
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float lightAng = lerp(-0.7, 0.7, tri);
    float strand = 0.75 + 0.25 * sin(p.x * 90.0 + sin(p.y * 6.0) * 2.0);
    float curve = p.x + 0.18 * sin(p.y * 2.2);
    float rLobe = exp(-pow((curve - lightAng * 0.45) * 4.2, 2.0));
    float ttLobe = exp(-pow((curve - lightAng * 0.45 - 0.30) * 3.0, 2.0));
    float trtLobe = exp(-pow((curve - lightAng * 0.45 + 0.34) * 5.0, 2.0));
    float3 hair = float3(0.16, 0.09, 0.05) * strand;
    float3 col = lerp(float3(0.08, 0.08, 0.11), float3(0.16, 0.15, 0.19), uv.y);
    float mask = smoothstep(0.02, -0.02, abs(p.x) - 0.62);
    float3 shaded = hair + float3(1.0, 0.98, 0.94) * rLobe * 0.85;
    shaded += lerp(float3(0.0, 0.0, 0.0), float3(0.85, 0.42, 0.16) * ttLobe * 0.95
                + float3(0.55, 0.26, 0.10) * trtLobe * 0.45, on);
    col = lerp(col, shaded * strand, mask);
    return col;
 
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frac(Time / Loop);
    float3 col = shade(i.uv, ph, On);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.18);
    return float4(col, 1.0);
}
