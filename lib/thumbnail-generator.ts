import SHOP_INFO from "@/constants/info";

type GenerateThumbnailOptions = {
  title: string;
  badge?: string;
  type: "product" | "post";
};

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  const usedWords = lines.join(" ").split(/\s+/).length;
  if (usedWords < words.length && lines.length > 0) {
    let last = lines[lines.length - 1];
    while (ctx.measureText(`${last}...`).width > maxWidth && last.length > 3) {
      last = last.slice(0, -1).trim();
    }
    lines[lines.length - 1] = `${last}...`;
  }

  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function generateThumbnailFromTitle({
  title,
  badge,
  type,
}: GenerateThumbnailOptions): Promise<{ file: File; previewUrl: string }> {
  const width = 1200;
  const height = 630;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Trình duyệt không hỗ trợ tạo ảnh Canvas");
  }

  const logoImg = await loadImage("/images/logo.png");

  // 1. Nền gradient đỏ - trắng sáng hiện đại
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, "#ffffff");
  bgGrad.addColorStop(0.55, "#fef2f2");
  bgGrad.addColorStop(1, "#fecaca");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Lưới kỹ thuật mờ tông đỏ nhạt
  ctx.strokeStyle = "rgba(185, 28, 28, 0.06)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 3. Điểm nhấn ánh sáng đỏ mềm góc phải dưới & góc trái trên
  const glowBottomRight = ctx.createRadialGradient(
    width - 100,
    height - 80,
    30,
    width - 100,
    height - 80,
    460,
  );
  glowBottomRight.addColorStop(0, "rgba(220, 38, 38, 0.22)");
  glowBottomRight.addColorStop(1, "rgba(220, 38, 38, 0)");
  ctx.fillStyle = glowBottomRight;
  ctx.fillRect(0, 0, width, height);

  // Viền nhấn đỏ trên cùng
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(0, 0, width, 10);

  const paddingX = 96;
  const maxTextWidth = width - paddingX * 2;
  const centerX = width / 2;

  // 4. Tính toán chiều cao khối trung tâm (Logo -> Badge -> Tiêu đề -> Thanh nhấn)
  const cleanTitle = title.trim();
  const fontSize =
    cleanTitle.length > 70 ? 44 : cleanTitle.length > 42 ? 52 : 60;
  const lineHeight = Math.round(fontSize * 1.24);

  ctx.font = `900 ${fontSize}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
  const lines = wrapLines(ctx, cleanTitle, maxTextWidth, 3);

  const logoH = logoImg ? 64 : 0;
  const gapLogoToBadge = logoImg ? 22 : 0;
  const badgeHeight = 42;
  const gapBadgeToTitle = 24;
  const titleBlockHeight = lines.length * lineHeight;
  const gapTitleToBar = 22;
  const barHeight = 6;

  const totalBlockHeight =
    logoH +
    gapLogoToBadge +
    badgeHeight +
    gapBadgeToTitle +
    titleBlockHeight +
    gapTitleToBar +
    barHeight;

  const usableHeight = height - 86;
  let cursorY = Math.max(36, Math.round((usableHeight - totalBlockHeight) / 2));

  // Logo light mode nằm căn giữa phía trên tên danh mục
  if (logoImg) {
    const logoW = Math.round(
      (logoImg.naturalWidth / logoImg.naturalHeight) * logoH,
    );
    ctx.drawImage(
      logoImg,
      Math.round(centerX - logoW / 2),
      cursorY,
      logoW,
      logoH,
    );
    cursorY += logoH + gapLogoToBadge;
  }

  // Badge tên danh mục (căn giữa)
  const badgeText = (
    badge?.trim() ||
    (type === "product" ? "SẢN PHẨM KỆ KIM PHÚ" : "CẨM NANG KHO VẬN")
  ).toUpperCase();

  ctx.font = "800 20px system-ui, -apple-system, 'Segoe UI', sans-serif";
  const badgeWidth = ctx.measureText(badgeText).width + 44;
  const badgeX = Math.round(centerX - badgeWidth / 2);

  ctx.fillStyle = "rgba(220, 38, 38, 0.1)";
  ctx.strokeStyle = "rgba(220, 38, 38, 0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(badgeX, cursorY, badgeWidth, badgeHeight, 21);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#b91c1c";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, centerX, cursorY + badgeHeight / 2 + 1);
  cursorY += badgeHeight + gapBadgeToTitle;

  // 5. Tiêu đề chính (căn giữa, chữ đậm nổi bật trên nền sáng)
  ctx.font = `900 ${fontSize}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
  ctx.fillStyle = "#18181b";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  lines.forEach((line, idx) => {
    ctx.fillText(line, centerX, cursorY + idx * lineHeight);
  });
  cursorY += titleBlockHeight + gapTitleToBar;

  // Thanh gạch nhấn đỏ căn giữa
  const barWidth = 120;
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.roundRect(
    Math.round(centerX - barWidth / 2),
    cursorY,
    barWidth,
    barHeight,
    3,
  );
  ctx.fill();

  // 6. Chân ảnh (Website + Hotline)
  ctx.textAlign = "left";
  ctx.strokeStyle = "rgba(185, 28, 28, 0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(paddingX, height - 76);
  ctx.lineTo(width - paddingX, height - 76);
  ctx.stroke();

  ctx.font = "700 20px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "#52525b";
  ctx.textBaseline = "middle";
  ctx.fillText("giakekimphu.com", paddingX, height - 38);

  const hotlineText = `Hotline: ${SHOP_INFO.HOTLINE.TEXT}`;
  ctx.font = "800 22px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "#b91c1c";
  const hotlineWidth = ctx.measureText(hotlineText).width;
  ctx.fillText(hotlineText, width - paddingX - hotlineWidth, height - 38);

  // Xuất ra File PNG
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Không thể xuất ảnh PNG"))),
      "image/png",
      0.95,
    );
  });

  const file = new File([blob], `thumbnail-${Date.now()}.png`, {
    type: "image/png",
  });
  const previewUrl = URL.createObjectURL(file);

  return { file, previewUrl };
}
