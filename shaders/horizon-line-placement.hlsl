// 地平線は目の高さに置く(HLSL / Shader Model 6.0)
// 地平線(アイレベル)がカメラの目の高さに現れる投影の芯。カメラ高さが変わると人物の頭が線の上下どちらへ出るかで高さが読める。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float eyeH = 1.6;                                          // 目の高さ
    float camH = lerp(0.5, 2.7, 0.5 + 0.5 * sin(TAU * ph));     // カメラの上下
    float horizonY = 0.5 + (eyeH - camH) * 0.16;              // 画面上の地平線
    float sea = smoothstep(horizonY, horizonY - 0.01, uv.y);
    col = lerp(colB, colA, sea);                                // 空と海
    float headY = 0.5 + (1.7 - camH) * 0.16;                   // 人物の頭(1.7m)
    float person = smoothstep(0.05, 0.04, length(uv - float2(0.38, headY)));
    float lampY = 0.5 + (3.2 - camH) * 0.16;
    float lamp = smoothstep(0.04, 0.03, length(uv - float2(0.66, lampY)));
    col = lerp(col, colC, max(person, lamp));
    float eyeLine = smoothstep(0.006, 0.0, abs(uv.y - horizonY)) * on;
    col = lerp(col, float3(1.0, 1.0, 1.0), eyeLine);                        // on: 目線の線を引く
    value = horizonY + eyeLine + on * 0.2;
    disp = float3(0.0, (camH - eyeH) * 0.08 * amt, 0.0);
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
    float eyeH = 1.6;                                          // 目の高さ
    float camH = lerp(0.5, 2.7, 0.5 + 0.5 * sin(TAU * ph));     // カメラの上下
    float horizonY = 0.5 + (eyeH - camH) * 0.16;              // 画面上の地平線
    float sea = smoothstep(horizonY, horizonY - 0.01, uv.y);
    col = lerp(colB, colA, sea);                                // 空と海
    float headY = 0.5 + (1.7 - camH) * 0.16;                   // 人物の頭(1.7m)
    float person = smoothstep(0.05, 0.04, length(uv - float2(0.38, headY)));
    float lampY = 0.5 + (3.2 - camH) * 0.16;
    float lamp = smoothstep(0.04, 0.03, length(uv - float2(0.66, lampY)));
    col = lerp(col, colC, max(person, lamp));
    float eyeLine = smoothstep(0.006, 0.0, abs(uv.y - horizonY)) * on;
    col = lerp(col, float3(1.0, 1.0, 1.0), eyeLine);                        // on: 目線の線を引く
    value = horizonY + eyeLine + on * 0.2;
    disp = float3(0.0, (camH - eyeH) * 0.08 * amt, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
