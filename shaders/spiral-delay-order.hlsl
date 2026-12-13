// 渦巻きの順番(外周から中心へ)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// SV_InstanceID から列と行を求め、GLSL と同じ計算をする。遅れ = 渦巻きの順番 / 48 × 2.6s。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer ArrayMotion : register(b0)
{
    float4x4 ViewProj;
    float Time;     // 秒
    float Loop;     // ループ秒数
    float Cols;     // 列数
    float Rows;     // 行数
    float Spacing;  // 間隔
    float Start;    // 動き始める時刻
    float Spread;   // 遅れの最大値(秒)
    float Duration; // 1 個が動く秒数
    float Reset;    // 戻し始める時刻
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos    : SV_Position;
    float3 normal : TEXCOORD0;
    float  amount : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    float index = (float)v.id;
    float col = fmod(index, Cols);
    float row = floor(index / Cols);
    float x = (col - (Cols - 1.0) * 0.5) * Spacing;
    float z = (row - (Rows - 1.0) * 0.5) * Spacing;
    float layer = min(min(col, row), min(Cols - 1.0 - col, Rows - 1.0 - row));
  float side = Cols - 2.0 * layer;
  float startN = Cols * Cols - side * side;
  float off = 0.0;
  if (row == layer) off = col - layer;
  else if (col == Cols - 1.0 - layer) off = side - 1.0 + (row - layer);
  else if (row == Rows - 1.0 - layer) off = 2.0 * (side - 1.0) + (Cols - 1.0 - layer - col);
  else off = 3.0 * (side - 1.0) + (Rows - 1.0 - layer - row);
  float delay01 = (startN + off) / (Cols * Cols - 1.0);
    float d = delay01 * Spread;
    float tt = fmod(Time, Loop);
    float u = clamp((tt - Start - d) / Duration, 0.0, 1.0);
    float a = (u <= 0.0 || u >= 1.0) ? 0.0 : pow(sin(3.14159265 * u), 1.5);
    float3 p = v.pos;
    float3 center;
    center = float3(x, 0.18 + 0.35 * a, z);
  p.y *= 1.0 + 2.2 * a;
    VSOut o;
    o.pos = mul(ViewProj, float4(center + p, 1.0));
    o.normal = v.normal;
    o.amount = a;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.55, 0.58, 0.61), float3(1.0, 0.69, 0.34), saturate(i.amount));
    return float4(baseCol * (0.25 + 0.75 * ndl) + float3(1.0, 0.69, 0.34) * 0.25 * i.amount, 1.0);
}
