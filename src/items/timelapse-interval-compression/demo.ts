/* タイムラプス。街の 1 日が 8 秒に圧縮され、太陽・雲・車の光が流れる(on)。
   off は実時間で、変化がほとんど見えない。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp } from "../../kit/math";
import type { Demo } from "../../demos/types";

export const LOOP = 8;

const demo: Demo = {
  id: "timelapse-interval-compression",
  still: 2.2,
  setup(S) {
    const studio = S.studio({
      floor: "plain",
      keyAzimuth: -40,
      keyElevation: 45,
      shadowExtent: 9,
      fogNear: 15,
      fogFar: 42,
      focus: new THREE.Vector3(0, 1.8, -3),
    });

    // 空(時刻で色が変わる)
    const skyMat = S.track(new THREE.MeshBasicMaterial({ color: "#8fb8d4", fog: false }));
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(36, 16), skyMat);
    sky.position.set(0, 5.5, -14);
    S.scene.add(sky);

    // 太陽と月
    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 18), S.mat.glow("amber", 3));
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 18),
      S.track(new THREE.MeshStandardMaterial({
        color: "#e8ecf2", emissive: "#b8c4d8", emissiveIntensity: 0.7, roughness: 0.8,
      })),
    );
    S.scene.add(sun, moon);

    // 街並みと時計塔
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(13, 48).rotateX(-Math.PI / 2),
      S.track(new THREE.MeshStandardMaterial({ color: "#4d565e", roughness: 1 })),
    );
    ground.position.y = 0.01;
    ground.receiveShadow = true;
    S.scene.add(ground);
    const buildingColors = ["#8a94a2", "#a2937f", "#7d8a96", "#96889a", "#84948a"];
    const windowMats: THREE.MeshStandardMaterial[] = [];
    for (let i = 0; i < 11; i++) {
      const h = 2.2 + ((i * 61) % 7) * 0.62;
      const w = 1.5 + (i % 3) * 0.35;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, 1.6),
        S.track(new THREE.MeshStandardMaterial({
          color: buildingColors[i % buildingColors.length], roughness: 0.95,
        })),
      );
      b.position.set(-8 + i * 1.62, h / 2, -6.5 - (i % 3) * 1.1);
      b.castShadow = true;
      b.receiveShadow = true;
      S.scene.add(b);
      // 窓(夜に灯る)
      const winMat = S.track(new THREE.MeshStandardMaterial({
        color: "#2e3d4a", emissive: "#ffd98a", emissiveIntensity: 0, roughness: 0.4,
      }));
      windowMats.push(winMat);
      for (let fy = 0; fy < Math.floor(h / 0.75); fy++) {
        for (let fx = 0; fx < 3; fx++) {
          if ((i + fy + fx) % 3 === 0) continue;
          const win = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.42), winMat);
          win.position.set(
            b.position.x - w / 2 + 0.35 + fx * (w - 0.7) / 2,
            0.65 + fy * 0.75,
            b.position.z + 0.81,
          );
          S.scene.add(win);
        }
      }
    }
    // 時計塔(針が回る)
    const tower = new THREE.Group();
    const towerBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 5.6, 1.15),
      S.track(new THREE.MeshStandardMaterial({ color: "#b0624a", roughness: 0.9 })),
    );
    towerBody.position.y = 2.8;
    towerBody.castShadow = true;
    const towerRoof = new THREE.Mesh(
      new THREE.ConeGeometry(1.0, 1.3, 4),
      S.track(new THREE.MeshStandardMaterial({ color: "#3f5d6b", roughness: 0.85 })),
    );
    towerRoof.position.y = 6.25;
    towerRoof.rotation.y = Math.PI / 4;
    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.46, 36),
      S.track(new THREE.MeshStandardMaterial({ color: "#f2ead8", roughness: 0.6 })),
    );
    clockFace.position.set(0, 4.85, 0.59);
    tower.add(towerBody, towerRoof, clockFace);
    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.03), S.mat.matte("ink"));
    hourHand.geometry.translate(0, 0.13, 0);
    hourHand.position.set(0, 4.85, 0.62);
    const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.42, 0.03), S.mat.matte("ink"));
    minuteHand.geometry.translate(0, 0.19, 0);
    minuteHand.position.set(0, 4.85, 0.63);
    tower.add(hourHand, minuteHand);
    tower.position.set(3.1, 0, -3.4);
    S.scene.add(tower);

    // 通りと車の光跡
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.08, 2.2),
      S.track(new THREE.MeshStandardMaterial({ color: "#33373c", roughness: 1 })),
    );
    road.position.set(0, 0.05, -1.2);
    road.receiveShadow = true;
    S.scene.add(road);
    type Car = { group: THREE.Group; lane: number; speed: number; offset: number };
    const cars: Car[] = [];
    const carColors = ["#c0392b", "#3a7ca5", "#f2ead8", "#f2b134", "#5d7a4a", "#e8e8e8"];
    for (let i = 0; i < 6; i++) {
      const group = new THREE.Group();
      const lane = i % 2 ? 0.55 : -0.55;
      const dir = lane > 0 ? 1 : -1;
      const bodyCar = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.34, 0.55),
        S.track(new THREE.MeshStandardMaterial({ color: carColors[i], roughness: 0.35, metalness: 0.3 })),
      );
      bodyCar.position.y = 0.32;
      bodyCar.castShadow = true;
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.3, 0.5),
        S.track(new THREE.MeshStandardMaterial({ color: "#22303c", roughness: 0.25 })),
      );
      cabin.position.y = 0.62;
      const headlight = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), S.mat.glow("amber", 2.6));
      headlight.position.set(dir * 0.6, 0.32, 0.16);
      const taillight = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), S.mat.glow("coral", 2.2));
      taillight.position.set(-dir * 0.6, 0.32, -0.16);
      // 光跡(残像の帯)
      const trail = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.05, 0.09),
        S.track(new THREE.MeshBasicMaterial({
          color: "#ffd98a", transparent: true, opacity: 0.4,
        })),
      );
      trail.position.set(-dir * 1.35, 0.32, 0.16);
      group.add(bodyCar, cabin, headlight, taillight, trail);
      group.position.z = -1.2 + lane;
      S.scene.add(group);
      cars.push({ group, lane, speed: 0.16 + (i % 3) * 0.05, offset: i * 0.19 });
    }

    // 雲
    const clouds: THREE.Group[] = [];
    const cloudMat = S.track(new THREE.MeshStandardMaterial({
      color: "#ffffff", roughness: 1, transparent: true, opacity: 0.88,
    }));
    for (let i = 0; i < 5; i++) {
      const cloud = new THREE.Group();
      for (let j = 0; j < 4; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.5 + (j % 3) * 0.22, 18, 12), cloudMat);
        puff.position.set(j * 0.62 - 0.9, (j % 2) * 0.22, 0);
        puff.scale.y = 0.62;
        cloud.add(puff);
      }
      cloud.position.set(-8 + i * 3.6, 5.6 + (i % 3) * 0.7, -8.5);
      clouds.push(cloud);
      S.scene.add(cloud);
    }

    S.camera.fov = 42;
    S.camera.position.set(0.4, 3.0, 8.4);
    S.target.set(0, 2.4, -3.5);

    const lights = [studio.key, studio.pool, studio.hemi, studio.rim];
    const baseIntensity = lights.map((l) => l.intensity);
    const daySky = new THREE.Color("#8fb8d4");
    const duskSky = new THREE.Color("#e88a5a");
    const nightSky = new THREE.Color("#141c2e");
    const tmpSky = new THREE.Color();

    // 時刻: on は 8 秒で 24 時間、off は実時間(8 秒)
    const hourAt = (t: number, on: boolean) => {
      const u = ((t % LOOP) + LOOP) % LOOP / LOOP;
      return on ? 6 + u * 24 : 10 + u * (8 / 3600);
    };

    return {
      update(t, on) {
        const hour = hourAt(t, on);
        const dayK = clamp(Math.sin(((hour - 6) / 12) * Math.PI), -1, 1); // 昼=1 夜=-1
        const sunAngle = ((hour - 6) / 12) * Math.PI;
        sun.position.set(Math.cos(sunAngle) * -9, Math.sin(sunAngle) * 7.5 + 0.4, -10);
        sun.visible = dayK > -0.12;
        const moonAngle = ((hour - 18) / 12) * Math.PI;
        moon.position.set(Math.cos(moonAngle) * -8, Math.sin(moonAngle) * 6.5 + 0.6, -10);
        moon.visible = dayK < 0.25;
        // 空と光
        if (dayK > 0.35) tmpSky.copy(duskSky).lerp(daySky, clamp((dayK - 0.35) / 0.65, 0, 1));
        else tmpSky.copy(nightSky).lerp(duskSky, clamp((dayK + 0.35) / 0.7, 0, 1));
        skyMat.color.copy(tmpSky);
        S.scene.background = tmpSky.clone();
        const lightK = clamp(0.16 + dayK * 0.95, 0.12, 1.1);
        lights.forEach((l, i) => (l.intensity = baseIntensity[i]! * lightK));
        const nightK = clamp(-dayK * 1.6 + 0.25, 0, 1);
        for (const m of windowMats) m.emissiveIntensity = nightK * 1.5;
        cloudMat.color.copy(tmpSky).lerp(new THREE.Color("#ffffff"), 0.55);
        // 雲と車: on は速く流れる
        const flow = on ? t : t * 0.012;
        clouds.forEach((cloud, i) => {
          const x = ((flow * 0.55 + i * 3.6) % 19 + 19) % 19 - 9.5;
          cloud.position.x = x;
        });
        for (const car of cars) {
          const dir = car.lane > 0 ? 1 : -1;
          const u = ((flow * car.speed + car.offset) % 1 + 1) % 1;
          car.group.position.x = dir > 0 ? -9.5 + u * 19 : 9.5 - u * 19;
        }
        // 時計の針
        hourHand.rotation.z = -((hour % 12) / 12) * TAU;
        minuteHand.rotation.z = -((hour % 1)) * TAU;
      },
      hud(t, on) {
        const hour = hourAt(t, on) % 24;
        const hh = Math.floor(hour);
        const mm = Math.floor((hour - hh) * 60);
        return {
          tag: on ? "1 日が 8 秒に圧縮される" : "実時間では変化が見えない",
          lines: [
            `時刻 ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")} · 圧縮率 ${on ? "10800倍" : "1倍"}`,
            `撮影間隔 ${on ? "30s" : "1/24s"} · t ${fmt.sec(((t % LOOP) + LOOP) % LOOP)} / ${LOOP}s`,
          ],
        };
      },
      select: [tower],
    };
  },
};
export default demo;
