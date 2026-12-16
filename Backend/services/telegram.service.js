import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import bigInt from "big-integer";

let client = null;
let isConnecting = false;
const mediaInfoCache = new Map();
const MEDIA_CACHE_TTL_MS = 10 * 60 * 1000;

export const initTelegramClient = async () => {
  const apiId = Number(process.env.TELEGRAM_API_ID);
  const apiHash = process.env.TELEGRAM_API_HASH;
  const sessionString = process.env.TELEGRAM_SESSION_STRING || "";

  if (!apiId || !apiHash || !sessionString) {
    console.warn(
      "Telegram credentials (TELEGRAM_API_ID, TELEGRAM_API_HASH, TELEGRAM_SESSION_STRING) are missing. Telegram streaming will be unavailable."
    );
    return null;
  }

  if (client && client.connected) return client;
  if (isConnecting) return client;

  try {
    isConnecting = true;
    const stringSession = new StringSession(sessionString);
    client = new TelegramClient(stringSession, apiId, apiHash, {
      connectionRetries: 5,
    });
    await client.connect();
    console.log("Connected to Telegram MTProto client");
    return client;
  } catch (error) {
    console.warn("Failed to connect Telegram client:", error.message);
    client = null;
    return null;
  } finally {
    isConnecting = false;
  }
};

export const getTelegramClient = async () => {
  if (client && client.connected) return client;
  return await initTelegramClient();
};

export const getTelegramStatus = () => ({
  configured: Boolean(
    process.env.TELEGRAM_API_ID &&
      process.env.TELEGRAM_API_HASH &&
      process.env.TELEGRAM_SESSION_STRING
  ),
  connected: Boolean(client && client.connected),
});

const resolveChannelEntity = async (tgClient, channelId) => {
  const rawChannel = String(channelId).trim();
  const peer = /^-?\d+$/.test(rawChannel) ? bigInt(rawChannel) : rawChannel;

  try {
    return await tgClient.getInputEntity(peer);
  } catch (initialError) {
    console.warn(
      `Entity cache miss for ${rawChannel}, refreshing dialogs:`,
      initialError.message
    );
    await tgClient.getDialogs({ limit: 100 });
    return await tgClient.getInputEntity(peer);
  }
};

export const getMessageMediaInfo = async (channelId, messageId) => {
  const tgClient = await getTelegramClient();
  if (!tgClient) {
    throw new Error("Telegram client is not configured or connected");
  }

  const cacheKey = `${channelId}:${messageId}`;
  const cachedEntry = mediaInfoCache.get(cacheKey);
  if (cachedEntry && Date.now() - cachedEntry.cachedAt < MEDIA_CACHE_TTL_MS) {
    return {
      tgClient,
      media: cachedEntry.media,
      fileSize: cachedEntry.fileSize,
      mimeType: cachedEntry.mimeType,
    };
  }

  const channelEntity = await resolveChannelEntity(tgClient, channelId);

  const messages = await tgClient.getMessages(channelEntity, {
    ids: [Number(messageId)],
  });

  const targetMessage = messages?.[0];
  if (!targetMessage || !targetMessage.media) {
    throw new Error("Media not found in the specified Telegram message");
  }

  const mediaDocument = targetMessage.media.document;
  if (!mediaDocument) {
    throw new Error(
      "Telegram message does not contain a streamable video/document"
    );
  }

  const fileSize = Number(mediaDocument.size?.toString() || 0);
  const mimeType = mediaDocument.mimeType || "video/mp4";

  mediaInfoCache.set(cacheKey, {
    media: targetMessage.media,
    fileSize,
    mimeType,
    cachedAt: Date.now(),
  });

  return {
    tgClient,
    media: targetMessage.media,
    fileSize,
    mimeType,
  };
};
