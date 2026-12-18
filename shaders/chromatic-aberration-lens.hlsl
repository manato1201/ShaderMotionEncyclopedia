// レンズの色収差(輪郭の色にじみ)(HLSL / Shader Model 6.0)
// 色ごとに倍率が違うため、R/G/Bを半径に比例してずらして標本化する。
// 中心ではずれ0、周辺ほど色の縁が出る。
// On = 1 が技法側、0 が比較側(色のにじまない輪郭)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Shift;  // 周辺での色ずれ量 (既定 0.018)
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; };
VSOut VSMain(VSIn In)
{
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(In.pos, 1.0)));
    Out.uv = In.uv;
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    float2 uv = In.uv;
    float ph = frac(Time / Loop);
  float3 col = float3(0.0, 0.0, 0.0);
  for (int ch = 0; ch < 3; ch++) {
    float scale = 1.0 + (float(ch) - 1.0) * Shift * On;
    float2 q = (uv - 0.5) * scale + 0.5;
    float3 scene = lerp(float3(0.55, 0.72, 0.92), float3(0.85, 0.90, 0.97), q.y);
    float ridge = 0.50 + 0.16 * sin(q.x * 8.0 + 1.0);
    if (q.y < ridge) scene = lerp(float3(0.18, 0.40, 0.26), float3(0.45, 0.65, 0.38), q.y);
    float tower = abs(q.x - 0.68) < 0.045 && q.y > 0.30 && q.y < 0.86 ? 1.0 : 0.0;
    if (tower > 0.5) scene = float3(0.88, 0.84, 0.76);
    float lamp = length(float2((q.x - 0.68) * 1.55, q.y - 0.90)) < 0.045 ? 1.0 : 0.0;
    if (lamp > 0.5) scene = float3(1.0, 0.85, 0.50);
    float bars = abs(frac(q.x * 14.0) - 0.5) > 0.44 && q.y < 0.34 ? 1.0 : 0.0;
    if (bars > 0.5) scene = float3(0.14, 0.14, 0.16);
    if (ch == 0) col.x = scene.x;
    if (ch == 1) col.y = scene.y;
    if (ch == 2) col.z = scene.z;
  }
  float r = length(uv - 0.5) * 2.0;
  float value = r * On;
    return float4(col, 1.0);
}
