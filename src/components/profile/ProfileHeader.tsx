import { UserProfile } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Phone, MapPin, Droplets } from "lucide-react";

interface ProfileHeaderProps {
  user: UserProfile;
}

export function ProfileHeader({ user }: ProfileHeaderProps) {
  return (
    <Card className="w-full md:w-1/3 overflow-hidden border-none shadow-lg bg-white relative">
      <div className="h-32 bg-gradient-to-br from-red-500 to-red-600 w-full" />
      <CardContent className="pt-0 relative px-6 pb-8">
        <div className="flex justify-center -mt-16 mb-6">
          <div className="h-32 w-32 rounded-3xl bg-white p-2 shadow-xl">
            <div className="h-full w-full rounded-2xl bg-slate-100 flex items-center justify-center border-4 border-slate-50 overflow-hidden">
              <User className="h-16 w-16 text-slate-300" />
            </div>
          </div>
        </div>
        
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-bold text-slate-900">{user.name}</h2>
          <p className="text-slate-500 font-medium text-sm flex items-center justify-center gap-1">
            <Badge variant="secondary" className="uppercase tracking-wider text-[10px] bg-slate-100">
              {user.role}
            </Badge>
          </p>
        </div>

        <div className="mt-8 space-y-4 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3 text-slate-600">
            <Phone className="h-4 w-4 text-slate-400" />
            <span className="text-sm">{user.phone || "Not provided"}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <MapPin className="h-4 w-4 text-slate-400" />
            <span className="text-sm">{user.location || "Not provided"}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <Droplets className="h-4 w-4 text-red-400" />
            <span className="text-sm font-semibold">Blood Group: {user.bloodGroup}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
