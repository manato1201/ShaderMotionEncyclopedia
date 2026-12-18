// 熱波のゆらぎ(HLSL / Shader Model 6.0)
// 夏の景色(空・山・建物・路面)を板に描き、地平線の上下だけ横へずらして陽炎にする。
// ずらしの時間係数は整数周期なので 6 秒で頭と尻が一致する。uOn = 0 では揺れない。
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
    float Strength;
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

float3 scene(float2 p) {
  // p: x -1.6..1.6 / y -0.9..0.9。夏の昼: 空・山・建物・路面
  float3 sky = lerp(float3(0.85, 0.93, 0.98), float3(0.45, 0.72, 0.92), smoothstep(0.05, 0.9, p.y));
  float sun = smoothstep(0.22, 0.05, length(p - float2(0.95, 0.58)));
  sky += float3(1.0, 0.9, 0.6) * sun * 0.8;
  float ridge = 0.18 + 0.16 * fbm(float2(p.x * 1.6 + 3.0, 0.0));
  float3 col = sky;
  col = lerp(col, float3(0.35, 0.48, 0.55), smoothstep(ridge, ridge - 0.02, p.y));
  // 建物: 横に並ぶ箱の列(高さは場所で決まる)
  float bx = floor((p.x + 1.6) / 0.32);
  float bh = 0.12 + hash21(float2(bx, 4.0)) * 0.3;
  float inBuilding = step(abs(frac((p.x + 1.6) / 0.32) - 0.5), 0.38) * step(0.0, p.y) * step(p.y, bh);
  float3 building = float3(0.55, 0.58, 0.62) * (0.8 + 0.4 * hash21(float2(bx, 9.0)));
  float win = step(0.6, frac(p.x * 22.0)) * step(0.5, frac(p.y * 26.0));
  building = lerp(building, float3(0.2, 0.3, 0.42), win * 0.7);
  col = lerp(col, building, inBuilding);
  // 路面: 手前ほど暗く、中央線が奥へ伸びる
  float road = smoothstep(0.02, -0.02, p.y);
  float3 asphalt = lerp(float3(0.32, 0.33, 0.36), float3(0.16, 0.17, 0.19), smoothstep(0.0, -0.9, p.y));
  float lane = step(abs(p.x), 0.012 + (-p.y) * 0.05) * step(0.5, frac(-p.y * 3.0));
  asphalt = lerp(asphalt, float3(0.95, 0.9, 0.7), lane * 0.85);
  col = lerp(col, asphalt, road);
  return col;
}
float4 PSMain(VSOut i) : SV_Target {
  float2 p = i.local;
  float ph = Time / Loop;
  // 地平線(y=0)の上下だけ効く包絡。上昇する層の模様で横へずらす(整数周期)
  float envelope = exp(-abs(p.y - 0.05) * 4.5);
  float wobble = sin(p.y * 46.0 - ph * 18.8496 + sin(p.x * 9.0 + ph * 12.5664) * 2.2)
               + 0.6 * sin(p.y * 83.0 - ph * 31.4159 + p.x * 17.0);
  float2 q = p + float2(wobble * Strength * envelope * On, 0.0);
  float3 col = scene(q);
  col = applyFog(col, distance(CameraPos, i.posW));
  return float4(col, 1.0);
}

