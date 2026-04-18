import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Sparkles } from "lucide-react";

interface StatusTrackerProps {
  progress: number;
  statusText: string;
}

export function StatusTracker({ progress, statusText }: StatusTrackerProps) {
  return (
    <Card className="border-none shadow-md bg-white">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-yellow-500" />
            Your Journey
          </CardTitle>
          <div className="bg-red-50 text-red-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-tighter">
            Real-time Update
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span className="text-slate-600">{statusText}</span>
            <span className="text-red-600">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2 bg-slate-100" />
        </div>
        
        <div className="grid grid-cols-4 gap-1 pt-2">
          {[1, 2, 3, 4].map((step) => {
            const isActive = (step * 25) <= progress;
            return (
              <div key={step} className="flex flex-col items-center gap-2">
                <div className={`h-2 w-full rounded-full ${isActive ? 'bg-red-500' : 'bg-slate-100'}`} />
                <span className={`text-[9px] font-bold uppercase ${isActive ? 'text-slate-900' : 'text-slate-300'}`}>
                  Phase 0{step}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
