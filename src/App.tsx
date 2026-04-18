/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { DonorForm } from "./components/DonorForm";
import { RecipientForm } from "./components/RecipientForm";
import { AdminDashboard } from "./components/AdminDashboard";
import { Auth } from "./components/Auth";
import { Profile } from "./components/Profile";
import { AIAssistant } from "./components/AIAssistant";
import { Toaster } from "@/components/ui/sonner";
import { motion, AnimatePresence } from "motion/react";
import { useStore } from "./store/useStore";

export default function App() {
  const { user, currentPage, setCurrentPage, fetchData, checkBotStatus } = useStore();

  useEffect(() => {
    fetchData();
    checkBotStatus();
  }, [fetchData, checkBotStatus]);

  // Protecting routes
  useEffect(() => {
    if ((currentPage === 'donor' || currentPage === 'recipient' || currentPage === 'admin') && !user) {
      setCurrentPage('auth');
    }
    window.scrollTo(0, 0);
  }, [currentPage, user, setCurrentPage]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {currentPage === 'home' && <Hero />}
            {currentPage === 'auth' && <Auth />}
            {currentPage === 'donor' && <DonorForm />}
            {currentPage === 'recipient' && <RecipientForm />}
            {currentPage === 'admin' && user?.role === 'admin' && <AdminDashboard />}
            {currentPage === 'profile' && user && <Profile />}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="bg-white border-t py-12 mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="bg-red-600 p-1.5 rounded-lg">
                <div className="h-4 w-4 bg-white rounded-full" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">LifeLink</span>
            </div>
            <p className="text-slate-500 text-sm">
              © 2026 LifeLink Organ Donation Network. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-slate-600">
              <a href="#" className="hover:text-red-600 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-red-600 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-red-600 transition-colors">Contact Us</a>
            </div>
          </div>
        </div>
      </footer>
      
      <Toaster position="top-center" />
      <AIAssistant />
    </div>
  );
}
