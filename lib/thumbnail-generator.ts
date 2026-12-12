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

  // Nếu còn dư chữ, thêm dấu "..." ở dòng cuối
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

  // 1. Nền gradient công nghiệp Kệ Kim Phú (navy -> slate đậm)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  if (type === "product") {
    bgGrad.addColorStop(0, "#0f172a");
    bgGrad.addColorStop(0.55, "#1e293b");
    bgGrad.addColorStop(1, "#0c192c");
  } else {
    bgGrad.addColorStop(0, "#111827");
    bgGrad.addColorStop(0.55, "#1f2937");
    bgGrad.addColorStop(1, "#1e1b4b");
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Lưới kỹ thuật mờ
  ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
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

  // 3. Điểm nhấn ánh sáng cam góc phải trên
  const glow = ctx.createRadialGradient(
    width - 140,
    90,
    20,
    width - 140,
    90,
    420,
  );
  glow.addColorStop(0, "rgba(234, 88, 12, 0.38)");
  glow.addColorStop(1, "rgba(234, 88, 12, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Viền nhấn cam bên trái
  ctx.fillStyle = "#ea580c";
  ctx.fillRect(0, 0, 14, height);

  const paddingX = 96;
  const maxTextWidth = width - paddingX * 2;
  const centerX = width / 2;

  // 4. Chuẩn bị tiêu đề trước để căn giữa theo cả chiều ngang & dọc
  const cleanTitle = title.trim();
  const fontSize = cleanTitle.length > 70 ? 46 : cleanTitle.length > 42 ? 54 : 62;
  const lineHeight = Math.round(fontSize * 1.25);

  ctx.font = `900 ${fontSize}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
  const lines = wrapLines(ctx, cleanTitle, maxTextWidth, 4);

  const badgeHeight = 46;
  const gapBadgeToTitle = 28;
  const titleBlockHeight = lines.length * lineHeight;
  const gapTitleToBar = 24;
  const barHeight = 7;
  const totalBlockHeight =
    badgeHeight + gapBadgeToTitle + titleBlockHeight + gapTitleToBar + barHeight;

  const usableHeight = height - 96; // trừ thanh footer
  const blockStartY = Math.max(48, Math.round((usableHeight - totalBlockHeight) / 2));

  // Badge danh mục / loại nội dung (căn giữa)
  const badgeText = (
    badge?.trim() ||
    (type === "product" ? "SẢN PHẨM KỆ KIM PHÚ" : "CẨM NANG KHO VẬN")
  ).toUpperCase();

  ctx.font = "700 22px system-ui, -apple-system, 'Segoe UI', sans-serif";
  const badgeWidth = ctx.measureText(badgeText).width + 44;
  const badgeX = Math.round(centerX - badgeWidth / 2);
  const badgeY = blockStartY;

  ctx.fillStyle = "rgba(234, 88, 12, 0.2)";
  ctx.strokeStyle = "rgba(251, 146, 60, 0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeWidth, badgeHeight, 23);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fdba74";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, centerX, badgeY + badgeHeight / 2 + 1);

  // 5. Tiêu đề chính (căn giữa)
  ctx.font = `900 ${fontSize}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  const startY = badgeY + badgeHeight + gapBadgeToTitle;
  lines.forEach((line, idx) => {
    ctx.fillText(line, centerX, startY + idx * lineHeight);
  });

  // Thanh gạch chân cam dưới tiêu đề (căn giữa)
  const barY = startY + titleBlockHeight + gapTitleToBar;
  const barWidth = 120;
  ctx.fillStyle = "#ea580c";
  ctx.beginPath();
  ctx.roundRect(Math.round(centerX - barWidth / 2), barY, barWidth, barHeight, 4);
  ctx.fill();

  // Reset textAlign về left cho footer
  ctx.textAlign = "left";

  // 6. Chân ảnh (Thương hiệu + Hotline)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(paddingX, height - 96);
  ctx.lineTo(width - paddingX, height - 96);
  ctx.stroke();

  ctx.font = "800 24px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.fillText("KỆ KIM PHÚ", paddingX, height - 50);

  ctx.font = "500 20px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("·  giakekimphu.com", paddingX + 160, height - 50);

  const hotlineText = `Hotline: ${SHOP_INFO.HOTLINE.TEXT}`;
  ctx.font = "700 22px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "#fb923c";
  const hotlineWidth = ctx.measureText(hotlineText).width;
  ctx.fillText(hotlineText, width - paddingX - hotlineWidth, height - 50);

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
