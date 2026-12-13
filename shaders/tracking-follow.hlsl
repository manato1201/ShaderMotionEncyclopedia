// 並走して追うを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// Time から対象の x を求め、eye と target の両方の x を同じだけ動かす。
// 相対位置が一定なので対象は画面の同じ場所に留まり、周りの物だけが流れる。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer TrackingFollow : register(b0)
{
    float4x4 World;
    float    Time;          // 秒
    float    Loop;          // 往復の周期(秒)
    float    Amplitude;     // 往復の振幅
    float    CameraHeight;  // カメラの高さ
    float    CameraZ;       // カメラの z(対象の面は z 0)
    float    SubjectY;      // カメラが見る高さ
    float    FovDeg;        // 画角(縦・度)
    float    Aspect;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float  depth   : TEXCOORD1;
};

float4x4 Perspective(float fovy, float aspect, float zn, float zf)
{
    float f = 1.0 / tan(fovy * 0.5);
    // 右手系・奥が -Z。深度は 0..1(D3D の約束)
    return float4x4(
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, zf / (zn - zf), zn * zf / (zn - zf),
        0, 0, -1, 0);
}

float4x4 LookAt(float3 eye, float3 target, float3 up)
{
    float3 z = normalize(eye - target);
    float3 x = normalize(cross(up, z));
    float3 y = cross(z, x);
    return float4x4(
        x.x, x.y, x.z, -dot(x, eye),
        y.x, y.y, y.z, -dot(y, eye),
        z.x, z.y, z.z, -dot(z, eye),
        0, 0, 0, 1);
}

VSOut VSMain(VSIn v)
{
    // 対象の x(周期 Loop の sin で往復)。eye と target が同じ x で並走する
    float subjectX = Amplitude * sin(6.2831853 * Time / Loop);
    float3 eye = float3(subjectX, CameraHeight, CameraZ);
    float3 target = float3(subjectX, SubjectY, 0.0);
    float4x4 view = LookAt(eye, target, float3(0, 1, 0));
    float4x4 proj = Perspective(radians(FovDeg), Aspect, 0.05, 100.0);

    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 viewPos = mul(view, world);
    o.pos = mul(proj, viewPos);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.depth = -viewPos.z;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 col = float3(0.85, 0.82, 0.78) * (0.15 + 0.85 * ndl);
    col = lerp(col, float3(0.06, 0.07, 0.08), saturate(i.depth / 30.0));
    return float4(col, 1.0);
}
