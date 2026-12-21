import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const baseName = path.basename(file.originalname, ext);

    // Remove problematic characters and limit length to avoid NAMETOOLONG
    const safeBase = baseName
      .normalize("NFKD")
      .replace(/[^\w\-]+/g, "_")
      .slice(0, 50) || "file";

    const timestamp = Date.now();
    const safeName = `${safeBase}_${timestamp}${ext}`;

    cb(null, safeName);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200 MB
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    if (
      ext !== ".jpg" &&
      ext !== ".jpeg" &&
      ext !== ".webp" &&
      ext !== ".png" &&
      ext !== ".mp4" &&
      ext !== ".mkv" &&
      ext !== ".webm" &&
      ext !== ".mov" &&
      ext !== ".pdf" &&
      ext !== ".avif"
    ) {
      cb(new Error(`Unsupported file type! ${ext}`), false);
    } else {
      cb(null, true);
    }
  },
});

export const descriptionImageUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
    if (!allowedTypes.has(file.mimetype)) {
      cb(new Error("Description images must be JPG, PNG, WebP, or AVIF"), false);
      return;
    }
    cb(null, true);
  },
});

export default upload;
