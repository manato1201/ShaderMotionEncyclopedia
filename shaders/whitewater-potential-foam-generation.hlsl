// 砕ける波頭の泡(HLSL / Shader Model 6.0)
// 波面の砕け具合(クレストの高さと急峻さ)から泡生成ポテンシャルを作り、流れで運ばれて残る泡にする芯。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float wave1 = sin((uv.x * 3.0 + uv.y * 1.2 - ph * 2.0) * TAU);
    float wave2 = sin((uv.x * 5.0 - uv.y * 2.0 - ph * 3.0) * TAU + 1.7);
    float h = wave1 * 0.65 + wave2 * 0.35;                     // 波面の高さ
    float steep = abs(cos((uv.x * 3.0 + uv.y * 1.2 - ph * 2.0) * TAU)); // 急峻さ
    float potential = smoothstep(0.55, 0.95, h) * steep;       // 砕ける場所だけ
    float2 advected = uv - float2(0.06, 0.02);                     // 流れで運ばれた先の泡
    float hAdv = sin((advected.x * 3.0 + advected.y * 1.2 - (ph - 0.04) * 2.0) * TAU);
    float foamTrail = smoothstep(0.45, 0.9, hAdv) * 0.55;      // 残る泡
    float foam = clamp(potential + foamTrail, 0.0, 1.0) * on * amt;
    col = lerp(colA, colB, clamp(h * 0.5 + 0.5, 0.0, 1.0));
    col = lerp(col, float3(0.97, 0.99, 1.0), foam);
    value = foam + h * 0.2;
    disp = float3(0.0, 0.0, h * 0.07);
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
    float wave1 = sin((uv.x * 3.0 + uv.y * 1.2 - ph * 2.0) * TAU);
    float wave2 = sin((uv.x * 5.0 - uv.y * 2.0 - ph * 3.0) * TAU + 1.7);
    float h = wave1 * 0.65 + wave2 * 0.35;                     // 波面の高さ
    float steep = abs(cos((uv.x * 3.0 + uv.y * 1.2 - ph * 2.0) * TAU)); // 急峻さ
    float potential = smoothstep(0.55, 0.95, h) * steep;       // 砕ける場所だけ
    float2 advected = uv - float2(0.06, 0.02);                     // 流れで運ばれた先の泡
    float hAdv = sin((advected.x * 3.0 + advected.y * 1.2 - (ph - 0.04) * 2.0) * TAU);
    float foamTrail = smoothstep(0.45, 0.9, hAdv) * 0.55;      // 残る泡
    float foam = clamp(potential + foamTrail, 0.0, 1.0) * on * amt;
    col = lerp(colA, colB, clamp(h * 0.5 + 0.5, 0.0, 1.0));
    col = lerp(col, float3(0.97, 0.99, 1.0), foam);
    value = foam + h * 0.2;
    disp = float3(0.0, 0.0, h * 0.07);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
