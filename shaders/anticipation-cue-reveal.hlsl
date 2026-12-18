// 予告サイン付きのカード出現(HLSL / Shader Model 6.0)
// 出現位置へ予告リングを先に出し(0.30-0.48)、視線が集まってからカードを出す(0.50-0.62)予告サインの芯。offは予告なしで突然現れる。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float2 spot = float2(0.12, 0.05);
    float cueProg = smoothstep(0.30, 0.48, ph);
    float cueAlpha = on * smoothstep(0.30, 0.36, ph) * (1.0 - smoothstep(0.48, 0.54, ph));
    float cueR = lerp(0.34, 0.17, cueProg);                    // リングが縮んで寄る
    float ring = smoothstep(0.025, 0.0, abs(length(p - spot) - cueR)) * cueAlpha;
    float reveal = smoothstep(0.50, 0.62, ph) * (1.0 - smoothstep(0.92, 1.0, ph));
    float cardScale = lerp(0.55, 1.0, reveal);
    float2 q = (p - spot) / max(cardScale, 0.001);
    float card = smoothstep(0.16, 0.15, max(abs(q.x), abs(q.y) * 1.35)) * reveal;
    col = lerp(colA, colB, uv.y);
    col = lerp(col, colC, ring);
    col = lerp(col, float3(0.96, 0.94, 0.88), card);
    value = ring + reveal;
    disp = float3(0.0, reveal * 0.06 * amt, 0.0);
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
    float2 spot = float2(0.12, 0.05);
    float cueProg = smoothstep(0.30, 0.48, ph);
    float cueAlpha = on * smoothstep(0.30, 0.36, ph) * (1.0 - smoothstep(0.48, 0.54, ph));
    float cueR = lerp(0.34, 0.17, cueProg);                    // リングが縮んで寄る
    float ring = smoothstep(0.025, 0.0, abs(length(p - spot) - cueR)) * cueAlpha;
    float reveal = smoothstep(0.50, 0.62, ph) * (1.0 - smoothstep(0.92, 1.0, ph));
    float cardScale = lerp(0.55, 1.0, reveal);
    float2 q = (p - spot) / max(cardScale, 0.001);
    float card = smoothstep(0.16, 0.15, max(abs(q.x), abs(q.y) * 1.35)) * reveal;
    col = lerp(colA, colB, uv.y);
    col = lerp(col, colC, ring);
    col = lerp(col, float3(0.96, 0.94, 0.88), card);
    value = ring + reveal;
    disp = float3(0.0, reveal * 0.06 * amt, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
