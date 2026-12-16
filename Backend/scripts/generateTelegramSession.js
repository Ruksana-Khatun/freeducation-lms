import "dotenv/config";
import readline from "readline";
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";

const readlineInterface = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const askQuestion = (promptText) =>
  new Promise((resolve) => {
    readlineInterface.question(promptText, (answer) => resolve(answer.trim()));
  });

const generateSession = async () => {
  try {
    const apiIdInput =
      process.env.TELEGRAM_API_ID ||
      (await askQuestion("Enter your TELEGRAM_API_ID: "));
    const apiHash =
      process.env.TELEGRAM_API_HASH ||
      (await askQuestion("Enter your TELEGRAM_API_HASH: "));

    const apiId = Number(apiIdInput);
    if (!apiId || !apiHash) {
      throw new Error("Valid TELEGRAM_API_ID and TELEGRAM_API_HASH are required.");
    }

    const stringSession = new StringSession("");
    const client = new TelegramClient(stringSession, apiId, apiHash, {
      connectionRetries: 5,
    });

    await client.start({
      phoneNumber: async () =>
        await askQuestion("Enter your Telegram phone number (with country code, e.g. +91...): "),
      password: async () =>
        await askQuestion("Enter your 2FA password (press Enter if none): "),
      phoneCode: async () =>
        await askQuestion("Enter the OTP code sent to your Telegram app: "),
      onError: (error) => {
        console.error("Telegram login error:", error.message);
      },
    });

    console.log("\nTelegram Session Generated. Add these to Backend/.env:\n");
    console.log(`TELEGRAM_API_ID=${apiId}`);
    console.log(`TELEGRAM_API_HASH=${apiHash}`);
    console.log(`TELEGRAM_SESSION_STRING=${client.session.save()}\n`);

    await client.disconnect();
  } catch (error) {
    console.error("Failed to generate Telegram session:", error.message);
    process.exitCode = 1;
  } finally {
    readlineInterface.close();
  }
};

generateSession();
