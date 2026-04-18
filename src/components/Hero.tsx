import { Button } from "@/components/ui/button";
import { motion } from "motion/react";
import { Heart, Users, ShieldCheck } from "lucide-react";
import { useStore } from "@/store/useStore";

export function Hero() {
  const { setCurrentPage } = useStore();

  return (
    <div className="relative overflow-hidden bg-white pt-16 pb-32">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="sm:text-center md:mx-auto md:max-w-2xl lg:col-span-6 lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700 ring-1 ring-inset ring-red-600/10">
                Saving Lives Together
              </span>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl md:text-6xl">
                Be a Hero. <span className="text-red-600">Donate Life.</span>
              </h1>
              <p className="mt-6 text-lg text-slate-600">
                LifeLink is a secure platform dedicated to connecting organ donors with those in need. 
                Every registration brings us one step closer to saving a life. Join our network today.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row gap-4 sm:justify-center lg:justify-start">
                <Button size="lg" className="bg-red-600 hover:bg-red-700 text-white px-8" onClick={() => setCurrentPage('donor')}>
                  Register as Donor
                </Button>
                <Button size="lg" variant="outline" className="px-8" onClick={() => setCurrentPage('recipient')}>
                  Need an Organ?
                </Button>
              </div>
            </motion.div>
          </div>
          <div className="relative mt-12 lg:col-span-6 lg:mt-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative mx-auto w-full max-w-lg"
            >
              <div className="relative block w-full overflow-hidden rounded-2xl bg-slate-100 shadow-xl">
                <img
                  className="w-full object-cover"
                  src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1000"
                  alt="Medical professionals"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent" />
              </div>
              
              <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-lg border border-slate-100 hidden sm:block">
                <div className="flex items-center gap-3">
                  <div className="bg-red-100 p-2 rounded-lg">
                    <Heart className="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">1,200+</p>
                    <p className="text-xs text-slate-500">Lives Saved</p>
                  </div>
                </div>
              </div>
              
              <div className="absolute -top-6 -right-6 bg-white p-4 rounded-xl shadow-lg border border-slate-100 hidden sm:block">
                <div className="flex items-center gap-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">5,000+</p>
                    <p className="text-xs text-slate-500">Registered Donors</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      
      <div className="mt-32 bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-3">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-lg font-semibold text-slate-900">Verified Network</h3>
              <p className="mt-2 text-slate-600">All registrations are verified by medical professionals to ensure safety and trust.</p>
            </div>
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <Heart className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-lg font-semibold text-slate-900">Multiple Organs</h3>
              <p className="mt-2 text-slate-600">Register for multiple organ donations including heart, liver, kidney, and more.</p>
            </div>
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-lg font-semibold text-slate-900">Real-time Matching</h3>
              <p className="mt-2 text-slate-600">Our advanced system matches donors with recipients in real-time based on urgency and compatibility.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
