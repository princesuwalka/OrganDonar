import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";

interface ActivityLogProps {
  hasRegistered: boolean;
  type: 'donor' | 'recipient' | null;
}

export function ActivityLog({ hasRegistered, type }: ActivityLogProps) {
  return (
    <Card className="border-none shadow-md bg-white">
      <CardHeader>
        <CardTitle className="text-lg font-bold flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-500" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100">
          <div className="relative">
            <div className="absolute -left-[24px] top-1.5 h-3 w-3 rounded-full bg-green-500 border-4 border-white shadow-sm" />
            <div>
              <p className="text-sm font-bold text-slate-900">Account Security Verified</p>
              <p className="text-xs text-slate-500">Identity checks completed successfully</p>
            </div>
          </div>
          {hasRegistered && (
            <div className="relative">
              <div className="absolute -left-[24px] top-1.5 h-3 w-3 rounded-full bg-blue-500 border-4 border-white shadow-sm" />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {type === 'donor' ? "Donor Registration Filed" : "Recipient Request Filed"}
                </p>
                <p className="text-xs text-slate-500">Documented on {new Date().toLocaleDateString()}</p>
              </div>
            </div>
          )}
          {!hasRegistered && (
             <div className="relative">
             <div className="absolute -left-[24px] top-1.5 h-3 w-3 rounded-full bg-slate-400 border-4 border-white shadow-sm" />
             <div>
               <p className="text-sm font-bold text-slate-900">Profile Finalized</p>
               <p className="text-xs text-slate-500">Documented on {new Date().toLocaleDateString()}</p>
             </div>
           </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
