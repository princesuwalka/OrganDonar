import { useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { storageService } from "@/lib/storage";
import { Donor, Recipient } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Heart, 
  Sparkles, 
  ShieldCheck,
  Map as MapIcon
} from "lucide-react";

import { LocationMap } from "./LocationMap";
import { DigitalIDCard } from "./DigitalIDCard";
import { ProfileHeader } from "./profile/ProfileHeader";
import { StatusTracker } from "./profile/StatusTracker";
import { ImpactCards } from "./profile/ImpactCards";
import { NotificationSettings } from "./profile/NotificationSettings";
import { ActivityLog } from "./profile/ActivityLog";

export function Profile() {
  const { user } = useStore();
  const [donorData, setDonorData] = useState<Donor | null>(null);
  const [recipientData, setRecipientData] = useState<Recipient | null>(null);
  const [isIDModalOpen, setIsIDModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      const allDonors = storageService.getDonors();
      const allRecipients = storageService.getRecipients();
      
      setDonorData(allDonors.find(d => d.uid === user.uid) || null);
      setRecipientData(allRecipients.find(r => r.uid === user.uid) || null);
    }
  }, [user]);

  if (!user) return null;

  const getStatusProgress = () => {
    if (donorData?.status === 'matched' || recipientData?.status === 'matched') return 100;
    if (donorData?.status === 'verified' || recipientData?.status === 'verified') return 75;
    if (donorData || recipientData) return 50;
    return 25;
  };

  const getStatusText = () => {
    if (donorData?.status === 'matched' || recipientData?.status === 'matched') return "Life-saving Match Found!";
    if (donorData?.status === 'verified' || recipientData?.status === 'verified') return "Identity Verified & Ready";
    if (donorData || recipientData) return "Registration Under Review";
    return "Profile Set Up Complete";
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row gap-6 items-start">
        <ProfileHeader user={user} />

        <div className="flex-1 space-y-6">
          <StatusTracker progress={getStatusProgress()} statusText={getStatusText()} />
          <ImpactCards user={user} onOpenIDCard={() => setIsIDModalOpen(true)} />
          <NotificationSettings />
          <ActivityLog hasRegistered={!!(donorData || recipientData)} type={donorData ? 'donor' : recipientData ? 'recipient' : null} />

          {/* Location Map */}
          <Card className="border-none shadow-md bg-white overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <MapIcon className="h-5 w-5 text-red-500" />
                Live Location
              </CardTitle>
            </CardHeader>
            <CardContent>
              <LocationMap 
                initialAddress={user.location} 
                initialLat={user.latitude}
                initialLng={user.longitude}
                isReadOnly={true} 
                onLocationSelect={() => {}} 
              />
            </CardContent>
          </Card>

          {/* Badges Section */}
          <Card className="border-none shadow-md bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-slate-400 uppercase tracking-widest">Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <div className="flex flex-col items-center gap-2 group">
                  <div className="h-16 w-16 rounded-full bg-red-50 flex items-center justify-center border-2 border-red-100 group-hover:scale-110 transition-transform cursor-help">
                    <Heart className="h-8 w-8 text-red-500 fill-red-100" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-700">Life Saver</span>
                </div>
                {user.role === 'donor' && (
                  <div className="flex flex-col items-center gap-2 group">
                    <div className="h-16 w-16 rounded-full bg-blue-50 flex items-center justify-center border-2 border-blue-100 group-hover:scale-110 transition-transform cursor-help">
                      <Sparkles className="h-8 w-8 text-blue-500" />
                    </div>
                    <span className="text-[10px] font-bold text-slate-700">Community Hero</span>
                  </div>
                )}
                <div className="flex flex-col items-center gap-2 opacity-30 grayscale cursor-not-allowed">
                  <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center border-2 border-slate-200">
                    <ShieldCheck className="h-8 w-8 text-slate-400" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">Verified Plus</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <DigitalIDCard 
        user={user} 
        isOpen={isIDModalOpen} 
        onClose={() => setIsIDModalOpen(false)} 
      />
    </div>
  );
}
