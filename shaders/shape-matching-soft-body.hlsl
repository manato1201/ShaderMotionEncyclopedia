// 潰れて戻るソフトボディ(形状マッチング)(HLSL / Shader Model 6.0)
// 変形から最適な剛体回転(極分解)を求め、元の形をその回転で置いた目標位置へ引き戻す形状マッチングの芯。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float press = (0.5 + 0.5 * sin(TAU * ph)) * amt;           // プレスの強さ
    float sx = 1.0 + press * 0.55; float sy = 1.0 - press * 0.42; // 潰れ(体積は近似保存)
    float shearF = press * 0.30;
    float a11 = sx; float a12 = shearF; float a21 = 0.0; float a22 = sy; // 変形行列A
    float rotAng = atan2(a21 - a12, a11 + a22);                 // 極分解の回転角
    float2 rest = p * 1.6;                                       // 元の形の点
    float2 deformed = float2(a11 * rest.x + a12 * rest.y, a21 * rest.x + a22 * rest.y);
    float2 goal = float2(cos(rotAng) * rest.x - sin(rotAng) * rest.y,
                     sin(rotAng) * rest.x + cos(rotAng) * rest.y); // 目標位置
    float stiffness = 0.72 * on;                               // off: 引き戻しなし
    float2 pos = lerp(deformed, goal, stiffness);
    float strain = length(deformed - goal);
    float inside = smoothstep(0.62, 0.58, max(abs(pos.x), abs(pos.y)));
    col = lerp(colA, colB, clamp(strain, 0.0, 1.0));
    col = lerp(col, colC, inside * 0.65);
    value = length(pos - goal); // 引き戻し後に残るずれ
    disp = float3((pos.x - rest.x) * 0.18, (pos.y - rest.y) * 0.18, 0.0);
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
    float press = (0.5 + 0.5 * sin(TAU * ph)) * amt;           // プレスの強さ
    float sx = 1.0 + press * 0.55; float sy = 1.0 - press * 0.42; // 潰れ(体積は近似保存)
    float shearF = press * 0.30;
    float a11 = sx; float a12 = shearF; float a21 = 0.0; float a22 = sy; // 変形行列A
    float rotAng = atan2(a21 - a12, a11 + a22);                 // 極分解の回転角
    float2 rest = p * 1.6;                                       // 元の形の点
    float2 deformed = float2(a11 * rest.x + a12 * rest.y, a21 * rest.x + a22 * rest.y);
    float2 goal = float2(cos(rotAng) * rest.x - sin(rotAng) * rest.y,
                     sin(rotAng) * rest.x + cos(rotAng) * rest.y); // 目標位置
    float stiffness = 0.72 * on;                               // off: 引き戻しなし
    float2 pos = lerp(deformed, goal, stiffness);
    float strain = length(deformed - goal);
    float inside = smoothstep(0.62, 0.58, max(abs(pos.x), abs(pos.y)));
    col = lerp(colA, colB, clamp(strain, 0.0, 1.0));
    col = lerp(col, colC, inside * 0.65);
    value = length(pos - goal); // 引き戻し後に残るずれ
    disp = float3((pos.x - rest.x) * 0.18, (pos.y - rest.y) * 0.18, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}
