// 関節の皺(圧縮で寄る布・皮膚)(HLSL / Shader Model 6.0)
// 曲げで内側に生じる圧縮ひずみに比例して、圧縮方向と直交する皺の振幅を出す芯。曲げ角が大きいほど深く寄る。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float bend = (0.5 + 0.5 * sin(TAU * ph)) * 1.9;            // 肘の曲げ角
    float inner = smoothstep(0.15, 0.5, uv.y);                 // 内側(圧縮側)
    float jointDist = (uv.x - 0.5) / 0.20;
    float nearJoint = exp(-jointDist * jointDist);     // 関節付近に集中
    float compression = bend * inner * nearJoint;              // 圧縮ひずみ
    float wrinkleAmp = 0.05 * compression * on * amt;
    float wrinkle = sin(uv.x * 90.0) * wrinkleAmp;            // 圧縮と直交する皺
    float shade = 0.72 + 0.28 * cos(uv.x * 90.0) * clamp(compression, 0.0, 1.0) * on;
    col = lerp(colA, colB, uv.y) * shade;
    col = lerp(col, colC, smoothstep(0.02, 0.0, abs(uv.x - 0.5)) * 0.5);
    value = wrinkleAmp * 8.0 + bend * 0.15;
    disp = float3(0.0, 0.0, wrinkle);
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
    float bend = (0.5 + 0.5 * sin(TAU * ph)) * 1.9;            // 肘の曲げ角
    float inner = smoothstep(0.15, 0.5, uv.y);                 // 内側(圧縮側)
    float jointDist = (uv.x - 0.5) / 0.20;
    float nearJoint = exp(-jointDist * jointDist);     // 関節付近に集中
    float compression = bend * inner * nearJoint;              // 圧縮ひずみ
    float wrinkleAmp = 0.05 * compression * on * amt;
    float wrinkle = sin(uv.x * 90.0) * wrinkleAmp;            // 圧縮と直交する皺
    float shade = 0.72 + 0.28 * cos(uv.x * 90.0) * clamp(compression, 0.0, 1.0) * on;
    col = lerp(colA, colB, uv.y) * shade;
    col = lerp(col, colC, smoothstep(0.02, 0.0, abs(uv.x - 0.5)) * 0.5);
    value = wrinkleAmp * 8.0 + bend * 0.15;
    disp = float3(0.0, 0.0, wrinkle);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
