// 曲がりが残る変形(塑性変形)(HLSL / Shader Model 6.0)
// 応力が降伏点を超えた分だけ塑性ひずみが残り、除荷しても元の形へ戻らない塑性変形の芯。弾性分だけが戻る。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float loadCycle = sin(TAU * ph);                           // 荷重の往復
    float stress = loadCycle * 1.35 * amt;                     // 応力(降伏点=1.0)
    float yieldPoint = 1.0;
    float maxStress = 1.35 * amt * smoothstep(0.0, 0.25, ph);  // これまでの最大応力
    float plastic = max(maxStress - yieldPoint, 0.0) * 0.85;   // 残る変形
    float elastic = stress * 0.22;                             // 戻る変形
    float bend = elastic + plastic * on;                       // off: 弾性だけ=真っ直ぐに戻る
    float along = uv.x;
    disp.y = -bend * along * along * 0.45;                     // 棒のたわみ
    float yielded = smoothstep(yieldPoint, yieldPoint + 0.1, abs(stress));
    col = lerp(colA, colB, uv.y);
    col = lerp(col, colC, yielded * 0.8);                       // 降伏した領域
    value = plastic * on + abs(elastic) * 0.4;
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
    float loadCycle = sin(TAU * ph);                           // 荷重の往復
    float stress = loadCycle * 1.35 * amt;                     // 応力(降伏点=1.0)
    float yieldPoint = 1.0;
    float maxStress = 1.35 * amt * smoothstep(0.0, 0.25, ph);  // これまでの最大応力
    float plastic = max(maxStress - yieldPoint, 0.0) * 0.85;   // 残る変形
    float elastic = stress * 0.22;                             // 戻る変形
    float bend = elastic + plastic * on;                       // off: 弾性だけ=真っ直ぐに戻る
    float along = uv.x;
    disp.y = -bend * along * along * 0.45;                     // 棒のたわみ
    float yielded = smoothstep(yieldPoint, yieldPoint + 0.1, abs(stress));
    col = lerp(colA, colB, uv.y);
    col = lerp(col, colC, yielded * 0.8);                       // 降伏した領域
    value = plastic * on + abs(elastic) * 0.4;
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
