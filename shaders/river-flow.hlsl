// 川の流れ(HLSL / Shader Model 6.0)
// 川面の板に流れ方向へ伸ばしたノイズの筋を流し、岸際と岩の周りだけ泡を白くする。
// 筋の時間係数は整数周期なので 6 秒で頭と尻が一致する。uOn = 0 では筋も泡も止まる。
// Three.js の ShaderMaterial 用。光と霧の uniform は舞台と共通。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3 CameraPos;
    float _padCam;
    float Time;
    float Loop;
    float On;
    float Foam;
    float3 DeepColor;
    float _pad_DeepColor;
    float3 ShallowColor;
    float _pad_ShallowColor;
    float3 LightDir;
    float _pad_LightDir;
    float3 LightColor;
    float _pad_LightColor;
    float3 SkyColor;
    float _pad_SkyColor;
    float3 GroundColor;
    float _pad_GroundColor;
    float3 FogColor;
    float _pad_FogColor;
    float FogNear;
    float FogFar;
};

struct VSIn
{
    float3 pos : POSITION;
    float3 normal : NORMAL;
    float2 uv : TEXCOORD0;
};

struct VSOut
{
    float4 pos : SV_Position;
    float2 local : TEXCOORD0;
    float2 uv : TEXCOORD1;
    float3 localPos : TEXCOORD2;
    float3 normalW : TEXCOORD3;
    float3 posW : TEXCOORD4;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.local = v.pos.xy;
    o.uv = v.uv;
    o.localPos = v.pos;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    return o;
}

float hash21(float2 p) {
  float3 p3 = frac(float3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return frac((p3.x + p3.y) * p3.z);
}
float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = frac(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + float2(1.0, 0.0));
  float c = hash21(i + float2(0.0, 1.0));
  float d = hash21(i + float2(1.0, 1.0));
  return lerp(lerp(a, b, u.x), lerp(c, d, u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.9375;
}
float3 applyFog(float3 col, float depth) {
  float f = clamp((depth - FogNear) / (FogFar - FogNear), 0.0, 1.0);
  return lerp(col, FogColor, f);
}

float4 PSMain(VSOut i) : SV_Target {
  float2 p = i.local; // x: -2.3..2.3(流れ方向) / y: -0.85..0.85(岸から岸)
  float flow = On * Time / Loop;
  // 流れ方向に伸ばした筋: x を圧縮し、時間で下流へ運ぶ(6 秒で整数周期)
  float streak = fbm(float2(p.x * 1.4 - flow * 6.0, p.y * 5.6));
  float streak2 = fbm(float2(p.x * 3.2 - flow * 12.0 + 7.0, p.y * 11.0));
  float shore = smoothstep(0.85, 0.25, abs(p.y)); // 中央 1 / 岸際 0
  float3 col = lerp(ShallowColor, DeepColor, shore);
  col += (streak - 0.5) * 0.16 + (streak2 - 0.5) * 0.08;
  // 泡: 岸際と岩(2 か所)の周りで、流れる筋の山だけ白くする
  float rockD = min(length(p - float2(-0.9, 0.25)), length(p - float2(1.15, -0.3)));
  float foamZone = clamp(smoothstep(0.62, 0.85, abs(p.y)) + smoothstep(0.42, 0.16, rockD), 0.0, 1.0);
  float foam = foamZone * smoothstep(0.58, 0.78, streak2) * Foam * (0.25 + 0.75 * On);
  col = lerp(col, float3(0.92, 0.97, 0.97), clamp(foam, 0.0, 1.0));
  // 空の映り込み: 視線が浅いほど明るく
  float3 V = normalize(CameraPos - i.posW);
  float fres = pow(1.0 - max(dot(V, normalize(i.normalW)), 0.0), 3.0);
  col += SkyColor * fres * 0.9;
  col = applyFog(col, distance(CameraPos, i.posW));
  return float4(col, 1.0);
}

