export const telegramService = {
  async sendNotification(message: string, chatId?: string) {
    try {
      const response = await fetch("/api/telegram/notify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chatId,
          message,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        // Log the specific telegram description if available for debugging
        if (data.telegramDescription) {
          console.error("Telegram API Detail:", data.telegramDescription);
        }
        throw new Error(data.error || "Failed to send Telegram notification");
      }
      return data;
    } catch (error: any) {
      console.error("Telegram Service Error:", error.message);
      // We don't want to crash the app if notification fails
      return { error: error.message || "Unknown error" };
    }
  },

  async getBotStatus() {
    try {
      const response = await fetch("/api/telegram/status");
      return await response.json();
    } catch (error) {
      console.error("Failed to fetch bot status:", error);
      return { configured: false, error: "Service unavailable" };
    }
  }
};
