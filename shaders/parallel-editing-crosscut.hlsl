// 並行編集で同時進行を示す(HLSL / Shader Model 6.0)
// 2つの出来事の物語時刻を同時に進め、切り替え間隔を短くしながら交互に見せる並行編集の芯。offは順番に見せる。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float progA = ph; float progB = ph;                        // 同時進行(on)
    float seqA = clamp(ph * 2.0, 0.0, 1.0);                    // 順番(off)
    float seqB = clamp(ph * 2.0 - 1.0, 0.0, 1.0);
    float cutRate = lerp(2.0, 9.0, ph);                         // 間隔が短くなる
    float shot = frac(ph * cutRate + ph * ph * 3.0);
    float showB = (shot < 0.5) ? 0.0 : 1.0;
    if (on < 0.5) showB = (ph < 0.5) ? 0.0 : 1.0;
    float pA = lerp(seqA, progA, on); float pB = lerp(seqB, progB, on);
    float2 train = float2(lerp(-0.40, 0.30, pA), -0.08);
    float2 runner = float2(lerp(-0.40, 0.30, pB), 0.02 + 0.05 * abs(sin(TAU * ph * 6.0)));
    float dA = smoothstep(0.16, 0.13, length((p - train) * float2(0.55, 1.4)));
    float dB = smoothstep(0.10, 0.08, length(p - runner));
    float3 shotA = lerp(lerp(colA, colB, uv.y), colC, dA);
    float3 shotB = lerp(lerp(colB, colA, uv.y), float3(0.95, 0.85, 0.70), dB);
    col = lerp(shotA, shotB, showB);
    value = lerp(pA, pB, showB) + showB * 0.2;
    disp = float3(lerp(train.x, runner.x, showB) * 0.3 * amt, 0.0, 0.0);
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
    float progA = ph; float progB = ph;                        // 同時進行(on)
    float seqA = clamp(ph * 2.0, 0.0, 1.0);                    // 順番(off)
    float seqB = clamp(ph * 2.0 - 1.0, 0.0, 1.0);
    float cutRate = lerp(2.0, 9.0, ph);                         // 間隔が短くなる
    float shot = frac(ph * cutRate + ph * ph * 3.0);
    float showB = (shot < 0.5) ? 0.0 : 1.0;
    if (on < 0.5) showB = (ph < 0.5) ? 0.0 : 1.0;
    float pA = lerp(seqA, progA, on); float pB = lerp(seqB, progB, on);
    float2 train = float2(lerp(-0.40, 0.30, pA), -0.08);
    float2 runner = float2(lerp(-0.40, 0.30, pB), 0.02 + 0.05 * abs(sin(TAU * ph * 6.0)));
    float dA = smoothstep(0.16, 0.13, length((p - train) * float2(0.55, 1.4)));
    float dB = smoothstep(0.10, 0.08, length(p - runner));
    float3 shotA = lerp(lerp(colA, colB, uv.y), colC, dA);
    float3 shotB = lerp(lerp(colB, colA, uv.y), float3(0.95, 0.85, 0.70), dB);
    col = lerp(shotA, shotB, showB);
    value = lerp(pA, pB, showB) + showB * 0.2;
    disp = float3(lerp(train.x, runner.x, showB) * 0.3 * amt, 0.0, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
