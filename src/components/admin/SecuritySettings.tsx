import { useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { storageService } from "@/lib/storage";
import { telegramService } from "@/services/telegramService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldCheck, RefreshCw, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { UserProfile } from "@/types";

export function SecuritySettings() {
  const { user, updateUserProfile, botInfo } = useStore();
  const [adminSecret, setAdminSecret] = useState("");
  const [newAdminSecret, setNewAdminSecret] = useState("");
  const [systemTelegramChatId, setSystemTelegramChatId] = useState("");

  useEffect(() => {
    setAdminSecret(storageService.getAdminSecret());
    if (user) {
      setSystemTelegramChatId(user.telegramChatId || "");
    }
  }, [user]);

  const handleUpdateAdminSecret = () => {
    if (!newAdminSecret.trim()) {
      toast.error("Secret key cannot be empty.");
      return;
    }
    storageService.setAdminSecret(newAdminSecret.trim());
    setAdminSecret(newAdminSecret.trim());
    setNewAdminSecret("");
    toast.success("Admin Authorization Key updated successfully.");
  };

  const generateRandomKey = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let result = "LL-";
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewAdminSecret(result);
  };

  const handleUpdateSystemTelegram = () => {
    updateUserProfile({ telegramChatId: systemTelegramChatId, telegramEnabled: true });
    toast.success("System Telegram ID updated!");
  };

  const testTelegram = async () => {
    if (!systemTelegramChatId) {
      toast.error("Please enter a Chat ID first");
      return;
    }
    toast.info("Sending test notification...");
    const result: any = await telegramService.sendNotification(
      "🏥 *LifeLink System Test* \nThis is a test notification from the LifeLink Admin Dashboard.", 
      systemTelegramChatId
    );
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Test notification sent successfully!");
    }
  };

  return (
    <div className="space-y-4">
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <ShieldCheck className="h-5 w-5" />
            Access Control & Authorization
          </CardTitle>
          <CardDescription>
            Manage the master authorization key required for new Administrator sign-ups.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4 max-w-xl">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Current Active Key</span>
              <Badge variant="outline" className="px-4 py-1 bg-white border-slate-200 font-mono text-base tracking-widest">
                {adminSecret}
              </Badge>
            </div>
            <div className="h-px bg-slate-200" />
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-slate-700">Set New Authorization Key</label>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={generateRandomKey}
                  className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 h-7"
                >
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Generate Random
                </Button>
              </div>
              <div className="flex gap-3">
                <Input 
                  placeholder="Enter new master key..." 
                  className="bg-white border-slate-200 h-12"
                  value={newAdminSecret}
                  onChange={(e) => setNewAdminSecret(e.target.value)}
                />
                <Button 
                  onClick={handleUpdateAdminSecret}
                  className="bg-red-600 hover:bg-red-700 h-12 px-8"
                >
                  Update Security Key
                </Button>
              </div>
              <p className="text-[10px] text-slate-400">
                Warning: Changing this key will invalidate the current one. New administrators will need this exact key to register. Existing administrators are not affected.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-md overflow-hidden bg-white mt-8">
        <CardHeader className="bg-indigo-600 text-white relative">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-xl text-white">Telegram System Alerts</CardTitle>
              <CardDescription className="text-indigo-100">Configure global match and system notifications.</CardDescription>
            </div>
          </div>
          {botInfo?.configured && botInfo.bot && (
            <div className="absolute top-4 right-4 items-center gap-2 bg-white/20 text-white px-3 py-1.5 rounded-lg text-xs font-bold backdrop-blur-sm border border-white/10 hidden sm:flex">
              <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
              @{botInfo.bot.username}
            </div>
          )}
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-bold text-slate-700">System Chat ID / Channel ID</Label>
              <div className="flex gap-2">
                <Input 
                  value={systemTelegramChatId}
                  onChange={(e) => setSystemTelegramChatId(e.target.value)}
                  placeholder="e.g. -100123456789"
                  className="font-mono bg-white border-slate-200"
                />
                <Button 
                  onClick={handleUpdateSystemTelegram}
                  className="bg-indigo-600 hover:bg-indigo-700 font-bold"
                >
                  Save Settings
                </Button>
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-4">
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                All critical system events (new matches, identity verifications) will be mirrored to this Telegram destination. 
                Ensure your bot (<b>TELEGRAM_BOT_TOKEN</b>) has sufficient permissions to post there.
              </p>
              <Button 
                variant="outline" 
                onClick={testTelegram}
                className="w-full border-indigo-200 text-indigo-600 hover:bg-indigo-50 font-bold uppercase tracking-widest text-[10px]"
              >
                Fire Test Notification
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
