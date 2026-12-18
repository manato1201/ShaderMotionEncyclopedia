// 誘導線で視線を主役へ運ぶ構図(HLSL / Shader Model 6.0)
// 手すりや柱列の線を消失点へ集め、視線を主役へ運ぶ誘導線の芯。点と直線の距離で線の光を描く。offは線の向きがばらばら。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float2 subject = float2(0.08, 0.06);                           // 主役=消失点
    float glow = 0.0;
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float2 edge = float2((fi < 2.0) ? -0.55 : 0.55, (frac(fi * 0.5) < 0.25) ? -0.45 : 0.45);
      float2 aimOff = edge + float2(sin(fi * 2.4) * 0.5, cos(fi * 1.9) * 0.4);
      float2 aim = lerp(aimOff, subject, on);                     // on: 全線が主役へ集まる
      float2 dir = normalize(aim - edge);
      float2 rel = p - edge;
      float along = clamp(dot(rel, dir), 0.0, length(aim - edge));
      float distLine = length(rel - dir * along);              // 点と線分の距離
      glow += exp(-distLine * 55.0) * (0.6 + 0.4 * sin((along * 4.0 - ph * 2.0) * TAU)); // 光が線に沿って主役へ流れる
    }
    float hero = smoothstep(0.11, 0.09, length(p - subject));
    col = lerp(colA, colB, uv.y);
    col += colC * clamp(glow, 0.0, 1.0) * 0.75 * amt;
    col = lerp(col, float3(1.0, 1.0, 1.0), hero);
    value = clamp(glow, 0.0, 1.0) + hero * 0.5;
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
    float2 subject = float2(0.08, 0.06);                           // 主役=消失点
    float glow = 0.0;
    for (int iLp = 0; iLp < 4; iLp++) {
      float fi = float(iLp);
      float2 edge = float2((fi < 2.0) ? -0.55 : 0.55, (frac(fi * 0.5) < 0.25) ? -0.45 : 0.45);
      float2 aimOff = edge + float2(sin(fi * 2.4) * 0.5, cos(fi * 1.9) * 0.4);
      float2 aim = lerp(aimOff, subject, on);                     // on: 全線が主役へ集まる
      float2 dir = normalize(aim - edge);
      float2 rel = p - edge;
      float along = clamp(dot(rel, dir), 0.0, length(aim - edge));
      float distLine = length(rel - dir * along);              // 点と線分の距離
      glow += exp(-distLine * 55.0) * (0.6 + 0.4 * sin((along * 4.0 - ph * 2.0) * TAU)); // 光が線に沿って主役へ流れる
    }
    float hero = smoothstep(0.11, 0.09, length(p - subject));
    col = lerp(colA, colB, uv.y);
    col += colC * clamp(glow, 0.0, 1.0) * 0.75 * amt;
    col = lerp(col, float3(1.0, 1.0, 1.0), hero);
    value = clamp(glow, 0.0, 1.0) + hero * 0.5;
    disp = float3(0.0, 0.0, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
