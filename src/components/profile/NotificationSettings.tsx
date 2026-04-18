import { useState } from "react";
import { useStore } from "@/store/useStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BellRing, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { telegramService } from "@/services/telegramService";

export function NotificationSettings() {
  const { user, updateUserProfile, botInfo } = useStore();
  const [telegramChatId, setTelegramChatId] = useState(user?.telegramChatId || "");
  const [telegramEnabled, setTelegramEnabled] = useState(user?.telegramEnabled || false);
  const [isTesting, setIsTesting] = useState(false);
  const [showTroubleshooting, setShowTroubleshooting] = useState(false);

  const handleUpdate = () => {
    updateUserProfile({ telegramChatId, telegramEnabled });
  };

  const testConnection = async () => {
    if (!telegramChatId) {
      toast.error("Please enter a Chat ID first");
      return;
    }
    setIsTesting(true);
    toast.info("Sending test notification...");
    const result: any = await telegramService.sendNotification(
      "👋 *LifeLink Connection Test* \nYour Telegram alerts are correctly configured!", 
      telegramChatId
    );
    setIsTesting(false);
    if (result.error) {
      toast.error(result.error);
      if (result.error.includes("Chat ID not found")) {
        setShowTroubleshooting(true);
      }
    } else {
      toast.success("Test notification sent successfully!");
      setShowTroubleshooting(false);
    }
  };

  return (
    <Card className="border-none shadow-md bg-white">
      <CardHeader>
        <CardTitle className="text-lg font-bold flex items-center gap-2">
          <BellRing className="h-5 w-5 text-indigo-500" />
          Notification Settings
        </CardTitle>
        <CardDescription>Get instant alerts via Telegram when a match is found.</CardDescription>
        
        {botInfo?.configured && botInfo.bot && (
          <div className="mt-2 flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1.5 rounded-lg text-xs font-bold border border-green-100">
            <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            Connected to @{botInfo.bot.username}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-start space-x-3 space-y-0 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <Checkbox 
            id="telegram-notifications" 
            checked={telegramEnabled}
            onCheckedChange={(checked) => setTelegramEnabled(checked === true)}
          />
          <div className="grid gap-1.5 leading-none">
            <Label htmlFor="telegram-notifications" className="text-sm font-bold text-slate-900 cursor-pointer">
              Enable Telegram Alerts
            </Label>
            <p className="text-xs text-slate-500">
              Receive 24/7 matches and status updates directly on your phone.
            </p>
          </div>
        </div>

        {telegramEnabled && (
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="chat-id" className="text-sm font-bold text-slate-700">Telegram Chat ID</Label>
              <div className="flex gap-2">
                <Input 
                  id="chat-id"
                  placeholder="e.g. 123456789"
                  value={telegramChatId}
                  onChange={(e) => setTelegramChatId(e.target.value)}
                  className="bg-white border-slate-200"
                />
                <Button 
                  onClick={handleUpdate}
                  className="bg-indigo-600 hover:bg-indigo-700 font-bold px-6"
                >
                  Save
                </Button>
              </div>
            </div>

            <div className="flex gap-4">
              <Button 
                variant="outline" 
                onClick={testConnection} 
                disabled={isTesting}
                className="w-full border-indigo-200 text-indigo-600 hover:bg-indigo-50 font-bold uppercase tracking-widest text-[10px]"
              >
                {isTesting ? "Testing..." : "Fire Test Notification"}
              </Button>
            </div>

            <AnimatePresence>
              {showTroubleshooting && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-4 bg-red-50 rounded-xl border border-red-100 space-y-3"
                >
                  <p className="text-xs font-bold text-red-700">⚠️ Connection Troubleshooting</p>
                  <ol className="text-[11px] text-red-600 space-y-2 list-decimal ml-4 font-medium">
                    <li>
                      Open Telegram and search for 
                      {botInfo?.bot ? (
                        <a href={`https://t.me/${botInfo.bot.username}`} target="_blank" className="underline font-bold mx-1">
                          @{botInfo.bot.username}
                        </a>
                      ) : " the LifeLink bot"}.
                    </li>
                    <li>
                      Send the <b>/start</b> command to the bot.
                    </li>
                    <li>
                      If using a group, add the bot to the group and make sure it has "Access to Messages" enabled.
                    </li>
                    <li>
                      Try your 10-digit Chat ID again.
                    </li>
                  </ol>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="p-3 bg-blue-50/50 rounded-lg border border-blue-100 flex gap-3">
              <MessageSquare className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[10px] text-blue-700 leading-relaxed font-medium">
                  To get your Chat ID, message <b>@userinfobot</b> or <b>@GetIDbot</b> on Telegram. 
                </p>
                {botInfo?.bot && (
                  <p className="text-[10px] text-blue-600">
                    Make sure you've started a chat with <a href={`https://t.me/${botInfo.bot.username}`} target="_blank" className="font-bold underline">@{botInfo.bot.username}</a> first!
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
