// FFT海洋の波面(HLSL / Shader Model 6.0)
// PhillipsスペクトルP(k)で波数成分の振幅を決め、逆変換の和で波面を作るFFT海洋の芯。成分ごとの振幅が風速・風向で決まる。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float2 windDir = normalize(float2(1.0, 0.35));
    float windSpeed = 14.0 * amt;
    float L = windSpeed * windSpeed / 9.8;                     // 最大波の尺度
    float h = 0.0; float ampSum = 0.0;
    for (int i = 0; i < 14; i++) {
      float fi = float(i);
      float ang = hash21(float2(fi, 3.7)) * TAU;
      float kMag = 0.35 + hash21(float2(fi, 9.1)) * 3.4;         // 波数
      float2 k = float2(cos(ang), sin(ang)) * kMag;
      float align = dot(normalize(k), windDir);
      float spectrum = exp(-1.0 / (kMag * L * 0.08)) / pow(kMag, 4.0)
                     * align * align;                          // Phillips P(k)
      float amp = sqrt(max(spectrum, 0.0)) * 0.55;
      float omega = sqrt(9.8 * kMag);                          // 分散関係
      float cycles = max(floor(omega * 0.55), 1.0);            // ループ用に整数周期化
      float phase0 = hash21(float2(fi, 5.3)) * TAU;
      float use = (on > 0.5 || i == 0) ? 1.0 : 0.0;            // off: うねり1成分だけ
      h += use * amp * cos(dot(k, p * 6.0) - TAU * ph * cycles + phase0);
      ampSum += use * amp;
    }
    h /= max(ampSum, 0.001);
    col = lerp(colA, colB, clamp(h * 0.5 + 0.5, 0.0, 1.0));
    col = lerp(col, colC, smoothstep(0.72, 0.95, h));           // 波頭の白み
    value = h * 0.5 + 0.5;
    disp = float3(0.0, 0.0, h * 0.10);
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
    float2 windDir = normalize(float2(1.0, 0.35));
    float windSpeed = 14.0 * amt;
    float L = windSpeed * windSpeed / 9.8;                     // 最大波の尺度
    float h = 0.0; float ampSum = 0.0;
    for (int iLp = 0; iLp < 14; iLp++) {
      float fi = float(iLp);
      float ang = hash21(float2(fi, 3.7)) * TAU;
      float kMag = 0.35 + hash21(float2(fi, 9.1)) * 3.4;         // 波数
      float2 k = float2(cos(ang), sin(ang)) * kMag;
      float align = dot(normalize(k), windDir);
      float spectrum = exp(-1.0 / (kMag * L * 0.08)) / pow(kMag, 4.0)
                     * align * align;                          // Phillips P(k)
      float amp = sqrt(max(spectrum, 0.0)) * 0.55;
      float omega = sqrt(9.8 * kMag);                          // 分散関係
      float cycles = max(floor(omega * 0.55), 1.0);            // ループ用に整数周期化
      float phase0 = hash21(float2(fi, 5.3)) * TAU;
      float use = (on > 0.5 || iLp == 0) ? 1.0 : 0.0;            // off: うねり1成分だけ
      h += use * amp * cos(dot(k, p * 6.0) - TAU * ph * cycles + phase0);
      ampSum += use * amp;
    }
    h /= max(ampSum, 0.001);
    col = lerp(colA, colB, clamp(h * 0.5 + 0.5, 0.0, 1.0));
    col = lerp(col, colC, smoothstep(0.72, 0.95, h));           // 波頭の白み
    value = h * 0.5 + 0.5;
    disp = float3(0.0, 0.0, h * 0.10);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
