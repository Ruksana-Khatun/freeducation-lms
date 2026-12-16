import { Router } from "express";
import {
  streamTelegramVideo,
  telegramStatus,
} from "../controllers/telegram.controller.js";

const router = Router();

router.get("/status", telegramStatus);
router.get("/stream/:channelId/:messageId", streamTelegramVideo);

export default router;
