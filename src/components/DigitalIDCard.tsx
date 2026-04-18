import { useRef } from "react";
import { UserProfile } from "@/types";
import { toPng } from "html-to-image";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { 
  Heart, 
  Download, 
  ShieldCheck, 
  User, 
  Droplets, 
  MapPin, 
  QrCode,
  Share2
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

interface DigitalIDCardProps {
  user: UserProfile;
  isOpen: boolean;
  onClose: () => void;
}

export function DigitalIDCard({ user, isOpen, onClose }: DigitalIDCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const downloadCard = async () => {
    if (cardRef.current === null) return;
    
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `LifeLink-ID-${user.name.replace(/\s+/g, '-').toLowerCase()}.png`;
      link.href = dataUrl;
      link.click();
      toast.success("Digital ID downloaded successfully!");
    } catch (err) {
      console.error("Card generation failed", err);
      toast.error("Failed to generate digital ID. Please try again.");
    }
  };

  const shareCard = () => {
    if (navigator.share) {
      navigator.share({
        title: 'LifeLink Digital ID',
        text: `I'm a verified ${user.role} on LifeLink Organ Donation Network.`,
        url: window.location.origin
      }).catch(console.error);
    } else {
      toast.info("Sharing is not supported on this browser.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-slate-50 border-none">
        <div className="p-6 pb-0">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Download className="h-5 w-5 text-red-500" />
              Digital ID Preview
            </DialogTitle>
            <DialogDescription>
              This card serves as your verified digital identification within the LifeLink Network.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-8 flex justify-center">
          {/* THE CARD TO BE EXPORTED */}
          <div 
            ref={cardRef}
            className="w-[340px] h-[520px] bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden relative border-[8px] border-slate-800"
          >
            {/* Top Branding Section */}
            <div className="bg-gradient-to-br from-red-600 to-red-700 h-48 p-8 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Heart className="h-32 w-32 fill-white" />
              </div>
              
              <div className="flex justify-between items-start relative z-10">
                <div className="flex items-center gap-2">
                  <div className="bg-white/20 p-1.5 rounded-lg backdrop-blur-md">
                    <Heart className="h-5 w-5 text-white fill-white" />
                  </div>
                  <span className="text-white font-black tracking-tighter text-xl">LifeLink</span>
                </div>
                <div className="bg-white/10 px-3 py-1 rounded-full backdrop-blur-md border border-white/20">
                  <span className="text-[10px] font-bold text-white uppercase tracking-widest">Verified</span>
                </div>
              </div>

              <div className="relative z-10">
                <h2 className="text-white/60 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">Membership ID</h2>
                <p className="text-white font-mono text-lg tracking-wider">
                  #{user.uid.slice(0, 8).toUpperCase()}
                </p>
              </div>
            </div>

            {/* Profile Content */}
            <div className="p-8 pt-12 text-white space-y-8 relative">
              {/* Profile Image placeholder */}
              <div className="absolute -top-16 left-8 h-24 w-24 rounded-2xl bg-white p-1 shadow-2xl border-4 border-slate-900 overflow-hidden">
                <div className="h-full w-full bg-slate-100 rounded-xl flex items-center justify-center">
                  <User className="h-12 w-12 text-slate-300" />
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="text-2xl font-black tracking-tight">{user.name}</h3>
                <p className="text-red-500 font-bold uppercase tracking-widest text-xs flex items-center gap-1.5">
                  {user.role === 'admin' ? 'System Administrator' : user.role === 'donor' ? 'Life Donor' : 'Network Recipient'}
                  <ShieldCheck className="h-3 w-3" />
                </p>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Blood Type</p>
                  <div className="flex items-center gap-1">
                    <Droplets className="h-4 w-4 text-red-500" />
                    <span className="text-lg font-bold">{user.bloodGroup}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Base Region</p>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span className="text-sm font-bold truncate">{user.location?.split(',')[0]}</span>
                  </div>
                </div>
              </div>

              <div className="pt-8 flex justify-between items-end border-t border-white/5">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Verified Since</p>
                    <p className="text-sm font-medium">{new Date().getFullYear()}</p>
                  </div>
                  <div className="bg-red-500 h-1 w-12 rounded-full" />
                </div>
                
                <div className="bg-white p-2 rounded-xl">
                  <QrCode className="h-12 w-12 text-slate-900" />
                </div>
              </div>
            </div>

            {/* Bottom Glow */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-50" />
          </div>
        </div>

        <DialogFooter className="bg-white p-6 gap-3">
          <Button 
            variant="outline" 
            className="flex-1 gap-2 border-slate-200"
            onClick={shareCard}
          >
            <Share2 className="h-4 w-4" /> Share
          </Button>
          <Button 
            className="flex-1 gap-2 bg-red-600 hover:bg-red-700"
            onClick={downloadCard}
          >
            <Download className="h-4 w-4" /> Save ID
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
