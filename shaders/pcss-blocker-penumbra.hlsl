// 柔らかい影（接地は硬く、離れるほどぼける）(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 遮蔽物までの距離から半影の幅を求め、接地部は硬く離れるほどぼける影にする。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「接地は硬く、ボールが離れるほど影の縁がぼける」、On = 0 が「距離によらず同じぼけ幅の影になる」。
// 近似の明記: 影地図の遮蔽物探索ではなく、半影幅 = 光源の大きさ × 遮蔽物から受光面までの距離 / 光源から遮蔽物までの距離、の式だけを取り出す最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(5)
    float    On;            // 1 = 接地は硬く、ボールが離れるほど影の縁がぼける / 0 = 距離によらず同じぼけ幅の影になる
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
    float height = lerp(0.55, 1.9, tri);
    float lightSize = 0.35;
    float penumbra = lightSize * height / max(2.2 - height, 0.35);
    float blur = lerp(0.05, clamp(penumbra, 0.02, 0.30), on);
    float2 shadowC = float2(0.10 + height * 0.10, -0.34);
    float shadowR = 0.20 + height * 0.05;
    float2 sp = (p - shadowC) * float2(1.0, 2.6);
    float shadow = smoothstep(shadowR + blur, shadowR - blur, length(sp));
    float3 col = lerp(float3(0.62, 0.60, 0.56), float3(0.82, 0.84, 0.88), uv.y);
    col *= 1.0 - shadow * lerp(0.55, 0.72, 1.0 - clamp(height / 1.9, 0.0, 1.0));
    float2 ballC = float2(-0.05, -0.34 + height * 0.34);
    float ball = smoothstep(0.20, 0.19, length(p - ballC));
    float shade = clamp(0.45 + (p.x - ballC.x) * -1.6 + (p.y - ballC.y) * 1.8, 0.1, 1.1);
    col = lerp(col, float3(0.78, 0.34, 0.26) * shade, ball);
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
