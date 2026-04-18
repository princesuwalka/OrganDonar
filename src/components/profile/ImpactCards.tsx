import { UserProfile } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Sparkles, ShieldCheck, Download, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

interface ImpactCardsProps {
  user: UserProfile;
  onOpenIDCard: () => void;
}

export function ImpactCards({ user, onOpenIDCard }: ImpactCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300 }}
        onClick={onOpenIDCard}
      >
        <Card className="h-full border-none shadow-md bg-slate-900 text-white overflow-hidden group cursor-pointer">
          <CardContent className="p-6 relative">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Heart className="h-24 w-24 fill-white" />
            </div>
            <div className="relative z-10 flex flex-col h-full justify-between gap-8">
              <div className="space-y-2">
                <div className="h-10 w-10 bg-white/10 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <Download className="h-5 w-5 text-red-400" />
                </div>
                <h3 className="text-xl font-bold">LifeLink Digital ID</h3>
                <p className="text-slate-400 text-sm">
                  Download your verified profile to share with family or keep in your digital wallet.
                </p>
              </div>
              <Button 
                variant="outline" 
                className="w-full bg-white/5 border-white/10 hover:bg-white/10 text-white"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenIDCard();
                }}
              >
                Generate Card <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <Card className="h-full border-none shadow-md bg-white overflow-hidden group cursor-pointer border-2 border-red-50 hover:border-red-100">
          <CardContent className="p-6 relative">
            <div className="relative z-10 flex flex-col h-full justify-between gap-8">
              <div className="space-y-2">
                <div className="h-10 w-10 bg-red-50 rounded-xl flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5 text-red-500" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Potential Impact</h3>
                <div className="space-y-4">
                  <p className="text-slate-500 text-sm leading-relaxed">
                    As a registered donor, you have the potential to save or improve up to:
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-black text-red-600">08</span>
                    <span className="text-slate-400 font-bold uppercase tracking-widest text-xs">Lives</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-red-600 font-semibold text-sm">
                Learn how <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
