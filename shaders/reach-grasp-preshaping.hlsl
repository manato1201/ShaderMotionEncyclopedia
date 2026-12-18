// 掴む前に手の形が決まる(HLSL / Shader Model 6.0)
// 到達距離に応じて指の開きを先に用意する(最大開口は接触前、そこから対象寸法へ閉じる)把持の事前形成の芯。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain
cbuffer PerObject : register(b0)
{
    float4x4 World; float4x4 ViewProj;
    float Time; float Loop; float On; float Amount;
    float3 ColorA; float _pad0; float3 ColorB; float _pad1; float3 ColorC; float _pad2;
};

static const float TAU = 6.28318530718;
float hash21(float2 p) { p = frac(p * float2(123.34, 345.45)); p += dot(p, p + 34.345); return frac(p.x * p.y); }
float noise2(float2 p) {
  float2 i = floor(p); float2 f = frac(p); float2 u = f * f * (3.0 - 2.0 * f);
  return lerp(lerp(hash21(i), hash21(i + float2(1.0, 0.0)), u.x),
             lerp(hash21(i + float2(0.0, 1.0)), hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float fbm2(float2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise2(p); p = p * 2.03 + float2(17.3, 9.1); a *= 0.5; }
  return v;
}

struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; float3 normalW : TEXCOORD1; };
VSOut VSMain(VSIn v)
{
    VSOut o; o.uv = v.uv;
    float2 uv = v.uv;
    float2 p = uv - 0.5;
    float ph = frac(Time / Loop);
    float on = On;
    float amt = Amount;
    float3 colA = ColorA; float3 colB = ColorB; float3 colC = ColorC;
    float value = 0.0; float3 col = colA; float3 disp = float3(0.0, 0.0, 0.0);
    float approach = smoothstep(0.05, 0.75, ph);               // リンゴへの接近
    float contact = smoothstep(0.72, 0.82, ph);
    float preshape = smoothstep(0.05, 0.55, ph) * (1.0 - contact * 0.55);
    float apertureOn = lerp(0.05, 0.30, preshape);              // 先に開いて用意する
    float apertureOff = lerp(0.05, 0.30, smoothstep(0.82, 0.95, ph)); // 触れてから開く
    float aperture = lerp(apertureOff, apertureOn, on) * amt;
    float2 hand = float2(lerp(-0.36, 0.10, approach), 0.02);
    float2 apple = float2(0.28, 0.0);
    float fingerA = smoothstep(0.07, 0.05, length(p - hand - float2(0.10, aperture * 0.5)));
    float fingerB = smoothstep(0.07, 0.05, length(p - hand - float2(0.10, -aperture * 0.5)));
    float fruit = smoothstep(0.13, 0.11, length(p - apple));
    col = lerp(colA, colB, uv.y);
    col = lerp(col, colC, fruit);
    col = lerp(col, float3(0.95, 0.80, 0.65), max(fingerA, fingerB));
    value = aperture;
    disp = float3(hand.x * 0.4, 0.0, 0.0);
    float4 world = mul(World, float4(v.pos + disp, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    return o;
}
float4 PSMain(VSOut i) : SV_Target
{
    float2 uv = i.uv;
    float2 p = uv - 0.5;
    float ph = frac(Time / Loop);
    float on = On;
    float amt = Amount;
    float3 colA = ColorA; float3 colB = ColorB; float3 colC = ColorC;
    float value = 0.0; float3 col = colA; float3 disp = float3(0.0, 0.0, 0.0);
    float approach = smoothstep(0.05, 0.75, ph);               // リンゴへの接近
    float contact = smoothstep(0.72, 0.82, ph);
    float preshape = smoothstep(0.05, 0.55, ph) * (1.0 - contact * 0.55);
    float apertureOn = lerp(0.05, 0.30, preshape);              // 先に開いて用意する
    float apertureOff = lerp(0.05, 0.30, smoothstep(0.82, 0.95, ph)); // 触れてから開く
    float aperture = lerp(apertureOff, apertureOn, on) * amt;
    float2 hand = float2(lerp(-0.36, 0.10, approach), 0.02);
    float2 apple = float2(0.28, 0.0);
    float fingerA = smoothstep(0.07, 0.05, length(p - hand - float2(0.10, aperture * 0.5)));
    float fingerB = smoothstep(0.07, 0.05, length(p - hand - float2(0.10, -aperture * 0.5)));
    float fruit = smoothstep(0.13, 0.11, length(p - apple));
    col = lerp(colA, colB, uv.y);
    col = lerp(col, colC, fruit);
    col = lerp(col, float3(0.95, 0.80, 0.65), max(fingerA, fingerB));
    value = aperture;
    disp = float3(hand.x * 0.4, 0.0, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
