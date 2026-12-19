import bigInt from "big-integer";
import {
  getMessageMediaInfo,
  getTelegramStatus,
} from "../services/telegram.service.js";
import ErrorApp from "../utils/error.utils.js";

export const telegramStatus = (req, res) => {
  res.status(200).json({
    success: true,
    ...getTelegramStatus(),
  });
};

export const streamTelegramVideo = async (req, res, next) => {
  try {
    const { channelId, messageId } = req.params;
    if (!channelId || !messageId) {
      return next(new ErrorApp("channelId and messageId are required", 400));
    }

    const { tgClient, media, fileSize, mimeType } = await getMessageMediaInfo(
      decodeURIComponent(channelId),
      messageId
    );

    if (!fileSize) {
      return next(new ErrorApp("Unable to determine media file size", 404));
    }

    const rangeHeader = req.headers.range;
    let byteStart = 0;
    let byteEnd = fileSize - 1;
    let statusCode = 200;

    if (rangeHeader) {
      const [rangeStartText, rangeEndText] = rangeHeader
        .replace(/bytes=/, "")
        .split("-");
      byteStart = parseInt(rangeStartText, 10);
      byteEnd = rangeEndText
        ? parseInt(rangeEndText, 10)
        : Math.min(byteStart + 20 * 1024 * 1024 - 1, fileSize - 1);

      const isInvalidRange =
        Number.isNaN(byteStart) ||
        byteStart >= fileSize ||
        byteEnd >= fileSize ||
        byteStart > byteEnd;

      if (isInvalidRange) {
        res.status(416).set({
          "Content-Range": `bytes */${fileSize}`,
        });
        return res.end();
      }
      statusCode = 206;
    }

    const chunkLength = byteEnd - byteStart + 1;
    const headers = {
      "Content-Type": mimeType,
      "Accept-Ranges": "bytes",
      "Content-Length": chunkLength,
      "Cache-Control": "no-cache",
    };

    if (req.query.download === "1") {
      const safeFileName =
        String(req.query.filename || "lecture.mp4")
          .replace(/[^\w.\- ]+/g, "_")
          .trim() || "lecture.mp4";
      headers["Content-Disposition"] = `attachment; filename="${safeFileName}"`;
    }

    if (statusCode === 206) {
      headers["Content-Range"] = `bytes ${byteStart}-${byteEnd}/${fileSize}`;
    }

    res.writeHead(statusCode, headers);

    let isResponseAborted = false;
    req.on("aborted", () => {
      isResponseAborted = true;
    });
    res.on("close", () => {
      if (!res.writableEnded) {
        isResponseAborted = true;
      }
    });

    const requestSize = 512 * 1024;
    const alignedOffset = byteStart - (byteStart % 4096);
    const leadingBytesToSkip = byteStart - alignedOffset;
    const requiredChunkCount = Math.ceil(
      (leadingBytesToSkip + chunkLength) / requestSize
    );

    const downloadIterator = tgClient.iterDownload({
      file: media,
      offset: bigInt(alignedOffset),
      limit: requiredChunkCount,
      requestSize,
    });

    let remainingSkipBytes = leadingBytesToSkip;
    let remainingResponseBytes = chunkLength;

    for await (const chunk of downloadIterator) {
      if (isResponseAborted || res.writableEnded || remainingResponseBytes <= 0) {
        break;
      }

      let outputChunk = chunk;
      if (remainingSkipBytes > 0) {
        if (outputChunk.length <= remainingSkipBytes) {
          remainingSkipBytes -= outputChunk.length;
          continue;
        }
        outputChunk = outputChunk.subarray(remainingSkipBytes);
        remainingSkipBytes = 0;
      }

      if (outputChunk.length > remainingResponseBytes) {
        outputChunk = outputChunk.subarray(0, remainingResponseBytes);
      }

      res.write(outputChunk);
      remainingResponseBytes -= outputChunk.length;
    }

    if (!res.writableEnded) {
      res.end();
    }
  } catch (error) {
    if (!res.headersSent) {
      return next(new ErrorApp(error.message || "Telegram stream failed", 500));
    }
    if (!res.writableEnded) {
      res.end();
    }
  }
};
