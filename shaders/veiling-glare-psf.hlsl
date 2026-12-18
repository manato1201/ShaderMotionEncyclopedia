// ベイリンググレア(白っぽい霞)(HLSL / Shader Model 6.0)
// 強い光がレンズ内で広い裾を持つPSFで画面全体へ散り、暗部を持ち上げるベイリンググレアの芯。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float3 scene = lerp(colA * 0.35, colA, uv.y);                 // 暗い室内
    float2 windowC = float2(0.68, 0.66);
    float windowMask = smoothstep(0.20, 0.18, max(abs(uv.x - windowC.x), abs(uv.y - windowC.y) * 1.3));
    scene = lerp(scene, float3(1.0, 0.97, 0.90), windowMask);     // 強い光源
    float r = length(uv - windowC);
    float psf = 1.0 / (1.0 + pow(r / 0.16, 2.0));              // 広い裾のPSF
    float glareAmt = (0.16 + 0.38 * psf) * amt * on;           // 全体へ薄く散る
    float3 glareCol = float3(0.92, 0.90, 0.82);
    col = scene * (1.0 - glareAmt) + glareCol * glareAmt;      // 暗部が持ち上がる
    value = glareAmt;
    disp = float3(0.0, 0.0, 0.0);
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
    float3 scene = lerp(colA * 0.35, colA, uv.y);                 // 暗い室内
    float2 windowC = float2(0.68, 0.66);
    float windowMask = smoothstep(0.20, 0.18, max(abs(uv.x - windowC.x), abs(uv.y - windowC.y) * 1.3));
    scene = lerp(scene, float3(1.0, 0.97, 0.90), windowMask);     // 強い光源
    float r = length(uv - windowC);
    float psf = 1.0 / (1.0 + pow(r / 0.16, 2.0));              // 広い裾のPSF
    float glareAmt = (0.16 + 0.38 * psf) * amt * on;           // 全体へ薄く散る
    float3 glareCol = float3(0.92, 0.90, 0.82);
    col = scene * (1.0 - glareAmt) + glareCol * glareAmt;      // 暗部が持ち上がる
    value = glareAmt;
    disp = float3(0.0, 0.0, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
