import * as THREE from "three";

export enum RackStyle {
  MEDIUM_DUTY = "MEDIUM_DUTY",
  SELECTIVE_PALLET = "SELECTIVE_PALLET",
  SLOTTED_V = "SLOTTED_V",
  DISPLAY = "DISPLAY",
}

export interface RackDimensions {
  lengthMm: number;
  depthMm: number;
  heightMm: number;
  defaultTiers: number;
  minTiers: number;
  maxTiers: number;
}

export interface BuiltRackResult {
  group: THREE.Group;
  dimensions: RackDimensions;
  style: RackStyle;
}

export function detectRackStyle(
  nameOrKey: string,
  categoryName?: string | null,
): RackStyle {
  const text = `${nameOrKey} ${categoryName ?? ""}`.toLowerCase();
  if (
    text.includes("v lỗ") ||
    text.includes("v-lỗ") ||
    text.includes("v lo") ||
    text.includes("v-lo") ||
    text.includes("sắt v") ||
    text.includes("đa năng") ||
    text.includes("slotted") ||
    text.includes("v-hole") ||
    text.includes("angle") ||
    text.includes("角钢") ||
    text.includes("万能") ||
    text.includes("v 孔")
  ) {
    return RackStyle.SLOTTED_V;
  }
  if (
    text.includes("selective") ||
    text.includes("pallet") ||
    text.includes("tải trọng nặng") ||
    text.includes("hạng nặng") ||
    text.includes("heavy") ||
    text.includes("drive") ||
    text.includes("double deep") ||
    text.includes("重型") ||
    text.includes("横梁式") ||
    text.includes("托盘")
  ) {
    return RackStyle.SELECTIVE_PALLET;
  }
  if (
    text.includes("siêu thị") ||
    text.includes("sieu-thi") ||
    text.includes("trưng bày") ||
    text.includes("tạp hóa") ||
    text.includes("supermarket") ||
    text.includes("display") ||
    text.includes("超市")
  ) {
    return RackStyle.DISPLAY;
  }
  return RackStyle.MEDIUM_DUTY;
}

export function getDefaultDimensions(style: RackStyle): RackDimensions {
  switch (style) {
    case RackStyle.SLOTTED_V:
      return {
        lengthMm: 1200,
        depthMm: 400,
        heightMm: 2000,
        defaultTiers: 5,
        minTiers: 3,
        maxTiers: 6,
      };
    case RackStyle.SELECTIVE_PALLET:
      return {
        lengthMm: 2700,
        depthMm: 1000,
        heightMm: 3200,
        defaultTiers: 3,
        minTiers: 2,
        maxTiers: 5,
      };
    case RackStyle.DISPLAY:
      return {
        lengthMm: 1200,
        depthMm: 450,
        heightMm: 1800,
        defaultTiers: 4,
        minTiers: 3,
        maxTiers: 6,
      };
    case RackStyle.MEDIUM_DUTY:
    default:
      return {
        lengthMm: 2000,
        depthMm: 600,
        heightMm: 2000,
        defaultTiers: 4,
        minTiers: 3,
        maxTiers: 6,
      };
  }
}

function createSlottedAngleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#c8d1dc";
    ctx.fillRect(0, 0, 64, 512);

    // Lỗ oval + lỗ tròn xen kẽ đặc trưng thép V lỗ
    ctx.fillStyle = "#334155";
    for (let y = 10; y < 504; y += 22) {
      ctx.beginPath();
      ctx.roundRect(22, y, 20, 11, 5);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOmegaPostTexture(baseColor: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 64, 512);

    // Hai hàng lỗ gài ngàm dọc mặt trước cột Omega
    ctx.fillStyle = "#0f172a";
    for (let y = 12; y < 504; y += 24) {
      ctx.fillRect(14, y, 10, 12);
      ctx.fillRect(40, y, 10, 12);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function enableShadows(group: THREE.Object3D) {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

function addSideBracing(
  group: THREE.Group,
  x: number,
  depth: number,
  height: number,
  mat: THREE.Material,
  segments = 4,
) {
  const startY = 0.18;
  const endY = height - 0.14;
  const segH = (endY - startY) / segments;
  const innerDepth = depth - 0.06;
  const diagLen = Math.hypot(innerDepth, segH);
  const angle = Math.atan2(segH, innerDepth);

  // Thanh giằng ngang đầu & cuối
  for (const hy of [startY, endY]) {
    const hBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 0.032, innerDepth),
      mat,
    );
    hBar.position.set(x, hy, 0);
    group.add(hBar);
  }

  // Thanh giằng chéo ziczac
  for (let i = 0; i < segments; i++) {
    const centerY = startY + i * segH + segH / 2;
    const strut = new THREE.Mesh(
      new THREE.BoxGeometry(0.026, 0.03, diagLen),
      mat,
    );
    strut.position.set(x, centerY, 0);
    strut.rotation.x = i % 2 === 0 ? angle : -angle;
    group.add(strut);
  }
}

/**
 * 1. KỆ SẮT V LỖ (Đúng kết cấu thép V chữ L đục lỗ 2 mặt, mâm tôn gấp mép có sóng tăng cứng, ke góc & đế nhựa)
 */
function buildSlottedVRack(tiers: number): THREE.Group {
  const group = new THREE.Group();
  const width = 1.2; // 1200mm
  const depth = 0.4; // 400mm
  const height = 2.0; // 2000mm
  const legW = 0.04; // Thép V40x40
  const legThick = 0.004;

  const postTex = createSlottedAngleTexture();
  const postMat = new THREE.MeshStandardMaterial({
    map: postTex,
    roughness: 0.36,
    metalness: 0.5,
  });
  const shelfMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.35,
    metalness: 0.45,
  });
  const gussetMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.35,
    metalness: 0.6,
  });
  const boltMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.85,
  });
  const footMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.85,
  });

  // 4 cột thép V chữ L thực sự (2 cánh vuông góc)
  const corners: [number, number][] = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];

  for (const [sx, sz] of corners) {
    const cx = sx * (width / 2);
    const cz = sz * (depth / 2);

    // Cánh theo trục X
    const flangeX = new THREE.Mesh(
      new THREE.BoxGeometry(legW, height, legThick),
      postMat,
    );
    flangeX.position.set(cx - sx * (legW / 2), height / 2, cz);
    group.add(flangeX);

    // Cánh theo trục Z
    const flangeZ = new THREE.Mesh(
      new THREE.BoxGeometry(legThick, height, legW),
      postMat,
    );
    flangeZ.position.set(cx, height / 2, cz - sz * (legW / 2));
    group.add(flangeZ);

    // Đế nhựa đen chân V
    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(legW + 0.012, 0.028, legW + 0.012),
      footMat,
    );
    foot.position.set(
      cx - sx * (legW / 2 - 0.002),
      0.014,
      cz - sz * (legW / 2 - 0.002),
    );
    group.add(foot);
  }

  // Các tầng mâm tôn gấp mép + sóng tăng cứng dưới mâm
  const bottomY = 0.14;
  const topY = height - 0.03;
  const levels = Array.from(
    { length: tiers },
    (_, i) => bottomY + i * ((topY - bottomY) / Math.max(tiers - 1, 1)),
  );

  levels.forEach((ly, idx) => {
    // Mặt mâm tôn
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.008, 0.008, depth - 0.008),
      shelfMat,
    );
    deck.position.set(0, ly, 0);
    group.add(deck);

    // 4 mép gấp xuống tạo độ dày 32mm của mâm tôn
    const lipH = 0.032;
    const lipT = 0.006;
    for (const sz of [-1, 1]) {
      const frontBackLip = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.008, lipH, lipT),
        shelfMat,
      );
      frontBackLip.position.set(
        0,
        ly - lipH / 2,
        sz * (depth / 2 - 0.007),
      );
      group.add(frontBackLip);
    }
    for (const sx of [-1, 1]) {
      const sideLip = new THREE.Mesh(
        new THREE.BoxGeometry(lipT, lipH, depth - 0.008),
        shelfMat,
      );
      sideLip.position.set(
        sx * (width / 2 - 0.007),
        ly - lipH / 2,
        0,
      );
      group.add(sideLip);
    }

    // 2 thanh sóng tăng cứng dưới mâm
    for (const rx of [-width * 0.22, width * 0.22]) {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 0.022, depth - 0.03),
        gussetMat,
      );
      rib.position.set(rx, ly - 0.015, 0);
      group.add(rib);
    }

    // Ke góc tam giác & bu-lông ở tầng trên cùng và dưới cùng
    if (idx === 0 || idx === levels.length - 1) {
      for (const [sx, sz] of corners) {
        const gusset = new THREE.Mesh(
          new THREE.BoxGeometry(0.065, 0.065, 0.006),
          gussetMat,
        );
        gusset.position.set(
          sx * (width / 2 - 0.036),
          ly - 0.035,
          sz * (depth / 2 + 0.004),
        );
        group.add(gusset);

        const bolt = new THREE.Mesh(
          new THREE.CylinderGeometry(0.006, 0.006, 0.014, 8),
          boltMat,
        );
        bolt.rotation.x = Math.PI / 2;
        bolt.position.set(
          sx * (width / 2 - 0.02),
          ly - 0.016,
          sz * (depth / 2 + 0.006),
        );
        group.add(bolt);
      }
    }
  });

  enableShadows(group);
  return group;
}

/**
 * 2. KỆ TRUNG TẢI (Cột thép Omega xanh dương đục lỗ + giằng chéo + beam Z cam + mâm tôn cam)
 */
function buildMediumDutyRack(tiers: number): THREE.Group {
  const group = new THREE.Group();
  const width = 2.0; // 2000mm
  const depth = 0.6; // 600mm
  const height = 2.0; // 2000mm

  const postTex = createOmegaPostTexture("#1d4ed8");
  const bluePostMat = new THREE.MeshStandardMaterial({
    map: postTex,
    roughness: 0.34,
    metalness: 0.55,
  });
  const blueBracingMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.36,
    metalness: 0.55,
  });
  const orangeBeamMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.32,
    metalness: 0.38,
  });
  const orangeDeckMat = new THREE.MeshStandardMaterial({
    color: 0xfb923c,
    roughness: 0.38,
    metalness: 0.3,
  });
  const footPlateMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    roughness: 0.45,
    metalness: 0.65,
  });

  // 4 cột Omega 50x60mm + bản mã chân trụ
  const postPositions: [number, number][] = [
    [-width / 2, -depth / 2],
    [-width / 2, depth / 2],
    [width / 2, -depth / 2],
    [width / 2, depth / 2],
  ];
  for (const [px, pz] of postPositions) {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, height, 0.06),
      bluePostMat,
    );
    post.position.set(px, height / 2, pz);
    group.add(post);

    // Bản mã chân trụ bắt sàn
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.012, 0.11),
      footPlateMat,
    );
    plate.position.set(px, 0.006, pz);
    group.add(plate);
  }

  // Hệ thanh giằng chéo & ngang 2 bên hồi
  addSideBracing(group, -width / 2, depth, height, blueBracingMat, Math.max(3, tiers));
  addSideBracing(group, width / 2, depth, height, blueBracingMat, Math.max(3, tiers));

  // Các tầng thanh beam cam + mâm tôn cam
  const bottomY = 0.2;
  const topY = height - 0.14;
  const levels = Array.from(
    { length: tiers },
    (_, i) => bottomY + i * ((topY - bottomY) / Math.max(tiers - 1, 1)),
  );

  levels.forEach((ly) => {
    for (const bz of [-depth / 2, depth / 2]) {
      // Thanh beam ZP cam
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.04, 0.075, 0.04),
        orangeBeamMat,
      );
      beam.position.set(0, ly, bz);
      group.add(beam);

      // Tai gài beam 2 đầu
      for (const sx of [-1, 1]) {
        const connector = new THREE.Mesh(
          new THREE.BoxGeometry(0.025, 0.11, 0.052),
          orangeBeamMat,
        );
        connector.position.set(sx * (width / 2 - 0.032), ly, bz);
        group.add(connector);
      }
    }

    // Mâm tôn cam đặt lọt lòng thanh beam
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.09, 0.026, depth - 0.05),
      orangeDeckMat,
    );
    deck.position.set(0, ly + 0.026, 0);
    group.add(deck);
  });

  enableShadows(group);
  return group;
}

/**
 * 3. KỆ SELECTIVE / TẢI TRỌNG NẶNG (Khung cao 3.2m, ốp bảo vệ chân vàng, beam hộp cam & thanh support pallet)
 */
function buildSelectivePalletRack(tiers: number): THREE.Group {
  const group = new THREE.Group();
  const width = 2.7; // 2700mm
  const depth = 1.0; // 1000mm
  const height = 3.2; // 3200mm

  const postTex = createOmegaPostTexture("#1e3a8a");
  const heavyBlueMat = new THREE.MeshStandardMaterial({
    map: postTex,
    roughness: 0.34,
    metalness: 0.6,
  });
  const bracingMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    roughness: 0.36,
    metalness: 0.55,
  });
  const orangeBeamMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.3,
    metalness: 0.42,
  });
  const yellowGuardMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.35,
    metalness: 0.3,
  });
  const galvMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.35,
    metalness: 0.7,
  });

  const postPositions: [number, number][] = [
    [-width / 2, -depth / 2],
    [-width / 2, depth / 2],
    [width / 2, -depth / 2],
    [width / 2, depth / 2],
  ];
  for (const [px, pz] of postPositions) {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, height, 0.09),
      heavyBlueMat,
    );
    post.position.set(px, height / 2, pz);
    group.add(post);

    // Ốp bảo vệ chân trụ màu vàng
    const guard = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.38, 0.14),
      yellowGuardMat,
    );
    guard.position.set(px, 0.19, pz);
    group.add(guard);
  }

  addSideBracing(group, -width / 2, depth, height, bracingMat, 5);
  addSideBracing(group, width / 2, depth, height, bracingMat, 5);

  const bottomY = 0.25;
  const topY = height - 0.45;
  const levels = Array.from(
    { length: tiers },
    (_, i) => bottomY + i * ((topY - bottomY) / Math.max(tiers - 1, 1)),
  );

  levels.forEach((ly) => {
    for (const bz of [-depth / 2, depth / 2]) {
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.06, 0.12, 0.055),
        orangeBeamMat,
      );
      beam.position.set(0, ly, bz);
      group.add(beam);
    }

    // 4 thanh support đỡ pallet mạ kẽm mỗi tầng
    for (const sx of [-0.95, -0.32, 0.32, 0.95]) {
      const support = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.035, depth - 0.04),
        galvMat,
      );
      support.position.set(sx, ly + 0.045, 0);
      group.add(support);
    }
  });

  enableShadows(group);
  return group;
}

/**
 * 4. KỆ SIÊU THỊ / TRƯNG BÀY (Lưng tôn trắng đục lỗ + tay đỡ + mâm trắng + nẹp giá cam)
 */
function buildDisplayRack(tiers: number): THREE.Group {
  const group = new THREE.Group();
  const width = 1.2;
  const depth = 0.45;
  const height = 1.8;

  const whiteMetal = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.32,
    metalness: 0.25,
  });
  const backPanelMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.45,
  });
  const priceRailMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.3,
  });

  const backPanel = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, 0.035),
    backPanelMat,
  );
  backPanel.position.set(0, height / 2, -depth / 2 + 0.02);
  group.add(backPanel);

  for (const px of [-width / 2 + 0.03, width / 2 - 0.03]) {
    const upright = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, height, 0.06),
      whiteMetal,
    );
    upright.position.set(px, height / 2, -depth / 2 + 0.03);
    group.add(upright);

    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.09, depth),
      whiteMetal,
    );
    leg.position.set(px, 0.045, 0);
    group.add(leg);
  }

  const bottomY = 0.12;
  const topY = height - 0.2;
  const levels = Array.from(
    { length: tiers },
    (_, i) => bottomY + i * ((topY - bottomY) / Math.max(tiers - 1, 1)),
  );

  levels.forEach((ly, idx) => {
    const shelfDepth = idx === 0 ? depth : depth - 0.08;
    const shelfZ = -depth / 2 + shelfDepth / 2 + 0.03;
    const shelf = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.04, 0.028, shelfDepth),
      whiteMetal,
    );
    shelf.position.set(0, ly, shelfZ);
    group.add(shelf);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.04, 0.038, 0.012),
      priceRailMat,
    );
    rail.position.set(0, ly, shelfZ + shelfDepth / 2 + 0.006);
    group.add(rail);
  });

  enableShadows(group);
  return group;
}

export function buildProductRack3D(
  nameOrKey: string,
  categoryName?: string | null,
  customTiers?: number,
): BuiltRackResult {
  const style = detectRackStyle(nameOrKey, categoryName);
  const dimensions = getDefaultDimensions(style);
  const tierMatch = nameOrKey.match(/([23456])\s*tầng/i);
  const tiers = Math.min(
    dimensions.maxTiers,
    Math.max(
      dimensions.minTiers,
      customTiers ?? (tierMatch ? Number(tierMatch[1]) : dimensions.defaultTiers),
    ),
  );

  let group: THREE.Group;
  switch (style) {
    case RackStyle.SLOTTED_V:
      group = buildSlottedVRack(tiers);
      break;
    case RackStyle.SELECTIVE_PALLET:
      group = buildSelectivePalletRack(tiers);
      break;
    case RackStyle.DISPLAY:
      group = buildDisplayRack(tiers);
      break;
    case RackStyle.MEDIUM_DUTY:
    default:
      group = buildMediumDutyRack(tiers);
      break;
  }

  return { group, dimensions, style };
}
