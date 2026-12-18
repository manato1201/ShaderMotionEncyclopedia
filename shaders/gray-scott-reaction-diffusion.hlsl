// 反応拡散の斑点模様(グレイ・スコット)(HLSL / Shader Model 6.0)
// Gray-Scottの更新式(拡散ラプラシアン+U V^2反応+供給F・除去k)の芯。実運用ではピンポンテクスチャでこの1ステップを繰り返し積分する。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float e = 0.012;
    float seedC = smoothstep(0.62, 0.78, noise2(uv * 7.0));
    float seedX = smoothstep(0.62, 0.78, noise2((uv + float2(e, 0.0)) * 7.0))
                + smoothstep(0.62, 0.78, noise2((uv - float2(e, 0.0)) * 7.0));
    float seedY = smoothstep(0.62, 0.78, noise2((uv + float2(0.0, e)) * 7.0))
                + smoothstep(0.62, 0.78, noise2((uv - float2(0.0, e)) * 7.0));
    float lapV = (seedX + seedY - 4.0 * seedC);                // 5点ラプラシアン
    float U = 1.0 - seedC * 0.5; float V = seedC * 0.5;
    float F = 0.037; float K = 0.060;                          // 斑点が分裂する領域
    float Du = 0.16; float Dv = 0.08;
    for (int i = 0; i < 16; i++) {                             // 反応項のサブステップ
      float uvv = U * V * V;
      U += (Du * (-lapV) - uvv + F * (1.0 - U)) * 0.35;
      V += (Dv * lapV + uvv - (F + K) * V) * 0.35;
      U = clamp(U, 0.0, 1.0); V = clamp(V, 0.0, 1.0);
    }
    float grown = clamp(V * (0.7 + 0.6 * ph) * amt, 0.0, 1.0);
    float shown = lerp(0.18, grown, on);                        // off: 均一な濃度
    col = lerp(colA, colB, shown);
    col = lerp(col, colC, smoothstep(0.45, 0.75, shown));
    value = shown;
    disp = float3(0.0, 0.0, shown * 0.05);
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
    float e = 0.012;
    float seedC = smoothstep(0.62, 0.78, noise2(uv * 7.0));
    float seedX = smoothstep(0.62, 0.78, noise2((uv + float2(e, 0.0)) * 7.0))
                + smoothstep(0.62, 0.78, noise2((uv - float2(e, 0.0)) * 7.0));
    float seedY = smoothstep(0.62, 0.78, noise2((uv + float2(0.0, e)) * 7.0))
                + smoothstep(0.62, 0.78, noise2((uv - float2(0.0, e)) * 7.0));
    float lapV = (seedX + seedY - 4.0 * seedC);                // 5点ラプラシアン
    float U = 1.0 - seedC * 0.5; float V = seedC * 0.5;
    float F = 0.037; float K = 0.060;                          // 斑点が分裂する領域
    float Du = 0.16; float Dv = 0.08;
    for (int iLp = 0; iLp < 16; iLp++) {                             // 反応項のサブステップ
      float uvv = U * V * V;
      U += (Du * (-lapV) - uvv + F * (1.0 - U)) * 0.35;
      V += (Dv * lapV + uvv - (F + K) * V) * 0.35;
      U = clamp(U, 0.0, 1.0); V = clamp(V, 0.0, 1.0);
    }
    float grown = clamp(V * (0.7 + 0.6 * ph) * amt, 0.0, 1.0);
    float shown = lerp(0.18, grown, on);                        // off: 均一な濃度
    col = lerp(colA, colB, shown);
    col = lerp(col, colC, smoothstep(0.45, 0.75, shown));
    value = shown;
    disp = float3(0.0, 0.0, shown * 0.05);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
