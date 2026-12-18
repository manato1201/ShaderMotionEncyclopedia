// ループの継ぎ目を溶かすクロスフェード(HLSL / Shader Model 6.0)
// ループ尾と頭の姿勢を重ね区間でアルファ混合し、跳びを二重像へ置き換えるクロスフェードの芯。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float winLen = 0.16;                                       // 重ね区間の長さ
    float w = smoothstep(1.0 - winLen, 1.0, ph) * on;          // 尾で頭が溶け込む重み
    float2 poseTail = float2(0.34, 0.10 * sin(TAU * ph));          // 終わりの姿勢
    float2 poseHead = float2(-0.34, 0.0);                          // 始まりの姿勢
    float2 poseNow = float2(lerp(-0.34, 0.34, ph), 0.10 * sin(TAU * ph));
    float dNow = smoothstep(0.15, 0.13, length(p - poseNow));
    float dHead = smoothstep(0.15, 0.13, length(p - poseHead));
    float mask = (w > 0.001) ? max(dNow * (1.0 - w), dHead * w) : dNow;
    col = lerp(colA, colB, uv.y);
    col = lerp(col, colC, clamp(mask, 0.0, 1.0));
    value = w + mask * 0.5;
    disp = float3(lerp(poseNow.x, poseHead.x, w) * 0.4, 0.0, 0.0);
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
    float winLen = 0.16;                                       // 重ね区間の長さ
    float w = smoothstep(1.0 - winLen, 1.0, ph) * on;          // 尾で頭が溶け込む重み
    float2 poseTail = float2(0.34, 0.10 * sin(TAU * ph));          // 終わりの姿勢
    float2 poseHead = float2(-0.34, 0.0);                          // 始まりの姿勢
    float2 poseNow = float2(lerp(-0.34, 0.34, ph), 0.10 * sin(TAU * ph));
    float dNow = smoothstep(0.15, 0.13, length(p - poseNow));
    float dHead = smoothstep(0.15, 0.13, length(p - poseHead));
    float mask = (w > 0.001) ? max(dNow * (1.0 - w), dHead * w) : dNow;
    col = lerp(colA, colB, uv.y);
    col = lerp(col, colC, clamp(mask, 0.0, 1.0));
    value = w + mask * 0.5;
    disp = float3(lerp(poseNow.x, poseHead.x, w) * 0.4, 0.0, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
