// 待機モーション(呼吸と微揺れ)(HLSL / Shader Model 6.0)
// 呼吸(胸の膨らみ)+重心の微揺れ(低周波の重ね)+視線のさまよいを足す待機モーションの芯。表示は読み取りのため誇張する。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float breath = sin(TAU * ph * 2.0);                        // 呼吸 2周期/loop
    float sway = 0.6 * sin(TAU * ph) + 0.4 * sin(TAU * ph * 3.0 + 1.3); // 重心の微揺れ
    float gaze = sin(TAU * ph * 5.0 + 0.7);                    // 視線のさまよい
    float ampScale = 0.035 * amt * on;                         // 実寸は±1.8cm程度を誇張
    float2 bodyC = float2(sway * ampScale, -0.05 + breath * 0.012 * on);
    float body = smoothstep(0.30, 0.27, length((p - bodyC) * float2(1.7, 1.0)));
    float2 headC = bodyC + float2(gaze * 0.02 * on, 0.34);
    float head = smoothstep(0.11, 0.09, length(p - headC));
    col = lerp(colA, colB, uv.y);
    col = lerp(col, colC, max(body, head));
    value = (sway * 0.5 + 0.5) * on + breath * 0.1 * on;
    disp = float3(sway * ampScale * 2.0, breath * 0.02 * on, 0.0);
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
    float breath = sin(TAU * ph * 2.0);                        // 呼吸 2周期/loop
    float sway = 0.6 * sin(TAU * ph) + 0.4 * sin(TAU * ph * 3.0 + 1.3); // 重心の微揺れ
    float gaze = sin(TAU * ph * 5.0 + 0.7);                    // 視線のさまよい
    float ampScale = 0.035 * amt * on;                         // 実寸は±1.8cm程度を誇張
    float2 bodyC = float2(sway * ampScale, -0.05 + breath * 0.012 * on);
    float body = smoothstep(0.30, 0.27, length((p - bodyC) * float2(1.7, 1.0)));
    float2 headC = bodyC + float2(gaze * 0.02 * on, 0.34);
    float head = smoothstep(0.11, 0.09, length(p - headC));
    col = lerp(colA, colB, uv.y);
    col = lerp(col, colC, max(body, head));
    value = (sway * 0.5 + 0.5) * on + breath * 0.1 * on;
    disp = float3(sway * ampScale * 2.0, breath * 0.02 * on, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
