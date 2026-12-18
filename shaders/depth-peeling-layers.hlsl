// 半透明レイヤーの分解(深度ピーリング)(HLSL / Shader Model 6.0)
// 前回抜いた深度より奥で最も手前の層を1枚ずつ剥がし、前から後ろへ透過率を更新しながら合成する深度ピーリングの芯。offは提出順のまま合成して前後が崩れる。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float transmittance = 1.0;
    float3 accum = float3(0.0, 0.0, 0.0);
    float prevDepth = -1.0;
    for (int peelPass = 0; peelPass < 5; peelPass++) {
      float bestDepth = 1e9; float3 bestCol = float3(0.0, 0.0, 0.0); float bestAlpha = 0.0;
      for (int i = 0; i < 5; i++) {                            // 層の候補を走査
        float fi = float(i);
        float depth = 0.18 + 0.16 * frac(fi * 0.618);         // 提出順と深度順がずれる
        float3 layerCol = lerp(colA, colB, fi / 4.0);
        layerCol = lerp(layerCol, colC, frac(fi * 0.37));
        float alpha = 0.38;
        float take = 0.0;
        if (on > 0.5) {                                        // ピーリング: 次に手前の層
          take = (depth > prevDepth && depth < bestDepth) ? 1.0 : 0.0;
        } else {                                               // off: 提出順そのまま
          take = (i == peelPass) ? 1.0 : 0.0;
        }
        if (take > 0.5) { bestDepth = depth; bestCol = layerCol; bestAlpha = alpha; }
      }
      prevDepth = bestDepth;
      float cover = smoothstep(0.42, 0.40, max(abs(p.x), abs(p.y) * 1.25));
      float a = bestAlpha * cover * amt;
      accum += transmittance * a * bestCol;                    // 前から後ろへ合成
      transmittance *= (1.0 - a);                              // 透過率を更新
    }
    col = accum + float3(0.10, 0.11, 0.13) * transmittance;
    value = dot(accum, float3(0.333, 0.333, 0.333)) + (1.0 - transmittance) * 0.5;
    disp = float3(0.0, 0.0, (1.0 - transmittance) * 0.05);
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
    float transmittance = 1.0;
    float3 accum = float3(0.0, 0.0, 0.0);
    float prevDepth = -1.0;
    for (int peelPass = 0; peelPass < 5; peelPass++) {
      float bestDepth = 1e9; float3 bestCol = float3(0.0, 0.0, 0.0); float bestAlpha = 0.0;
      for (int i = 0; i < 5; i++) {                            // 層の候補を走査
        float fi = float(i);
        float depth = 0.18 + 0.16 * frac(fi * 0.618);         // 提出順と深度順がずれる
        float3 layerCol = lerp(colA, colB, fi / 4.0);
        layerCol = lerp(layerCol, colC, frac(fi * 0.37));
        float alpha = 0.38;
        float take = 0.0;
        if (on > 0.5) {                                        // ピーリング: 次に手前の層
          take = (depth > prevDepth && depth < bestDepth) ? 1.0 : 0.0;
        } else {                                               // off: 提出順そのまま
          take = (i == peelPass) ? 1.0 : 0.0;
        }
        if (take > 0.5) { bestDepth = depth; bestCol = layerCol; bestAlpha = alpha; }
      }
      prevDepth = bestDepth;
      float cover = smoothstep(0.42, 0.40, max(abs(p.x), abs(p.y) * 1.25));
      float a = bestAlpha * cover * amt;
      accum += transmittance * a * bestCol;                    // 前から後ろへ合成
      transmittance *= (1.0 - a);                              // 透過率を更新
    }
    col = accum + float3(0.10, 0.11, 0.13) * transmittance;
    value = dot(accum, float3(0.333, 0.333, 0.333)) + (1.0 - transmittance) * 0.5;
    disp = float3(0.0, 0.0, (1.0 - transmittance) * 0.05);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
