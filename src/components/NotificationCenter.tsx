import { useState } from "react";
import { Bell, CheckCircle2, Info, AlertTriangle } from "lucide-react";
import { AppNotification, UserProfile } from "@/types";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { useStore } from "@/store/useStore";

export function NotificationCenter({ user }: { user: UserProfile }) {
  const { notifications, markAsRead } = useStore();
  const [open, setOpen] = useState(false);

  // Filter notifications for current user
  const userNotifications = notifications.filter(n => n.userId === user.uid);
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const getIcon = (type: AppNotification["type"]) => {
    switch (type) {
      case "match":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "system":
        return <Info className="h-4 w-4 text-blue-500" />;
      case "update":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Bell className="h-4 w-4 text-slate-500" />;
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "relative hover:bg-slate-100 transition-colors"
        )}
      >
        <Bell className="h-5 w-5 text-slate-600" />
        {unreadCount > 0 && (
          <Badge
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-600 border-2 border-white text-[10px]"
          >
            {unreadCount}
          </Badge>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 shadow-2xl border-slate-200" align="end">
        <div className="flex items-center justify-between p-4 border-b bg-slate-50/50">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Bell className="h-4 w-4 text-red-600" />
            Notifications
          </h3>
          {unreadCount > 0 && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
              {unreadCount} New
            </span>
          )}
        </div>
        <ScrollArea className="h-[350px]">
          {userNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-12 px-4 text-center">
              <div className="bg-slate-50 p-4 rounded-full mb-4">
                <Bell className="h-8 w-8 text-slate-300" />
              </div>
              <p className="text-sm text-slate-500 font-medium">No notifications yet</p>
              <p className="text-xs text-slate-400 mt-1">We'll alert you when matches are found.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {userNotifications.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    "p-4 transition-colors cursor-pointer group",
                    !n.read ? "bg-blue-50/30 hover:bg-blue-50/50" : "hover:bg-slate-50"
                  )}
                  onClick={() => markAsRead(n.id)}
                >
                  <div className="flex gap-3">
                    <div className="mt-1">{getIcon(n.type)}</div>
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-start gap-2">
                        <p className={cn(
                          "text-sm font-bold", 
                          !n.read ? "text-slate-900" : "text-slate-600"
                        )}>
                          {n.title}
                        </p>
                        {!n.read && (
                          <div className="h-2 w-2 bg-blue-600 rounded-full mt-1.5 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed font-medium">
                        {n.message}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <p className="text-[10px] text-slate-400 font-medium">
                          {formatDistanceToNow(n.createdAt, { addSuffix: true })}
                        </p>
                        {!n.read && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 text-[10px] py-0 px-2 text-blue-600 hover:text-blue-700 hover:bg-blue-100/50"
                          >
                            Mark as read
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        {userNotifications.length > 0 && (
          <div className="p-3 border-t bg-slate-50/30 text-center">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-[11px] text-slate-500 hover:text-red-600 w-full font-bold uppercase tracking-wider"
              onClick={() => {
                userNotifications.forEach(n => !n.read && markAsRead(n.id));
              }}
            >
              Clear All Notifications
            </Button>
          </div>
        )}
      </PopoverContent>
 popoverTrigger    </Popover>
  );
}
