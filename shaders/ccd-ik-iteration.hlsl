// CCD IK(末端から関節を回す)(HLSL / Shader Model 6.0)
// 末端側の関節から順に、先端が目標を向くよう角度差(atan2の外積・内積)を足すCCD反復の芯。uv.xが反復回数(1..14)の掃引で、右ほど先端が目標へ届く。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float2 target = float2(0.55 * cos(TAU * ph), 0.85 + 0.45 * sin(TAU * ph));
    float a0 = 0.5; float a1 = -0.7; float a2 = 0.6; float a3 = -0.4; // 関節角(相対)
    float seg = 0.55;
    float iterLimit = lerp(1.0, 1.0 + floor(uv.x * 13.99), on); // off: 1回だけ
    for (int it = 0; it < 14; it++) {
      if (float(it) >= iterLimit) break;
      for (int j = 3; j >= 0; j--) {                           // 末端側から根元へ
        float2 joint = float2(0.0, 0.0); float2 tip = float2(0.0, 0.0); float ang = 0.0;
        for (int k = 0; k < 4; k++) {
          if (k == j) joint = tip;
          float ak = (k == 0) ? a0 : (k == 1) ? a1 : (k == 2) ? a2 : a3;
          ang += ak;
          tip += seg * float2(sin(ang), cos(ang));               // 順運動学(FK)
        }
        float2 toTip = tip - joint; float2 toTgt = target - joint;
        float dAng = atan2(toTip.x * toTgt.y - toTip.y * toTgt.x, dot(toTip, toTgt));
        if (j == 0) a0 += dAng; else if (j == 1) a1 += dAng;
        else if (j == 2) a2 += dAng; else a3 += dAng;
      }
    }
    float2 tipF = float2(0.0, 0.0); float angF = 0.0;
    for (int k = 0; k < 4; k++) {
      float ak = (k == 0) ? a0 : (k == 1) ? a1 : (k == 2) ? a2 : a3;
      angF += ak; tipF += seg * float2(sin(angF), cos(angF));
    }
    float err = length(target - tipF);
    value = clamp(1.0 - err / 1.6, 0.0, 1.0);                  // 届くほど1
    col = lerp(colA, colB, value);
    col = lerp(col, colC, smoothstep(0.06, 0.02, abs(uv.y - value)) * 0.8); // 誤差曲線
    disp = float3(0.0, (tipF.y - 1.0) * 0.05, 0.0);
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
    float2 target = float2(0.55 * cos(TAU * ph), 0.85 + 0.45 * sin(TAU * ph));
    float a0 = 0.5; float a1 = -0.7; float a2 = 0.6; float a3 = -0.4; // 関節角(相対)
    float seg = 0.55;
    float iterLimit = lerp(1.0, 1.0 + floor(uv.x * 13.99), on); // off: 1回だけ
    for (int it = 0; it < 14; it++) {
      if (float(it) >= iterLimit) break;
      for (int j = 3; j >= 0; j--) {                           // 末端側から根元へ
        float2 joint = float2(0.0, 0.0); float2 tip = float2(0.0, 0.0); float ang = 0.0;
        for (int k = 0; k < 4; k++) {
          if (k == j) joint = tip;
          float ak = (k == 0) ? a0 : (k == 1) ? a1 : (k == 2) ? a2 : a3;
          ang += ak;
          tip += seg * float2(sin(ang), cos(ang));               // 順運動学(FK)
        }
        float2 toTip = tip - joint; float2 toTgt = target - joint;
        float dAng = atan2(toTip.x * toTgt.y - toTip.y * toTgt.x, dot(toTip, toTgt));
        if (j == 0) a0 += dAng; else if (j == 1) a1 += dAng;
        else if (j == 2) a2 += dAng; else a3 += dAng;
      }
    }
    float2 tipF = float2(0.0, 0.0); float angF = 0.0;
    for (int k = 0; k < 4; k++) {
      float ak = (k == 0) ? a0 : (k == 1) ? a1 : (k == 2) ? a2 : a3;
      angF += ak; tipF += seg * float2(sin(angF), cos(angF));
    }
    float err = length(target - tipF);
    value = clamp(1.0 - err / 1.6, 0.0, 1.0);                  // 届くほど1
    col = lerp(colA, colB, value);
    col = lerp(col, colC, smoothstep(0.06, 0.02, abs(uv.y - value)) * 0.8); // 誤差曲線
    disp = float3(0.0, (tipF.y - 1.0) * 0.05, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
