import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Donor, Recipient, UserProfile, Status, AppNotification, BloodGroup, OrganType } from '@/types';
import { storageService } from '@/lib/storage';
import { toast } from 'sonner';

interface AppState {
  // Auth
  user: UserProfile | null;
  setUser: (user: UserProfile | null) => void;
  logout: () => void;

  // Navigation
  currentPage: string;
  setCurrentPage: (page: string) => void;

  // Data
  donors: Donor[];
  recipients: Recipient[];
  availableOrgans: string[];
  notifications: AppNotification[];
  botInfo: {
    configured: boolean;
    bot?: { username: string; first_name: string };
    error?: string;
  } | null;

  // Actions
  fetchData: () => void;
  checkBotStatus: () => Promise<void>;
  addDonor: (donor: Omit<Donor, 'id' | 'status' | 'createdAt'>) => void;
  addRecipient: (recipient: Omit<Recipient, 'id' | 'status' | 'createdAt'>) => void;
  updateDonorStatus: (id: string, status: Status) => void;
  updateRecipientStatus: (id: string, status: Status) => void;
  deleteRecord: (type: 'donors' | 'recipients' | 'users', id: string) => void;
  addOrgan: (organ: string) => void;
  deleteOrgan: (organ: string) => void;
  markAsRead: (id: string) => void;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  login: (user: UserProfile) => void;
  signup: (user: UserProfile) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      currentPage: 'home',
      donors: [],
      recipients: [],
      availableOrgans: [],
      notifications: [],
      botInfo: null,

      setUser: (user) => set({ user }),
      checkBotStatus: async () => {
        const botInfo = await telegramService.getBotStatus();
        set({ botInfo });
      },
      login: (user) => {
        storageService.setCurrentUser(user);
        set({ user });
        get().fetchData();
      },
      signup: (user) => {
        storageService.setCurrentUser(user);
        set({ user });
        get().fetchData();
      },
      logout: () => {
        storageService.setCurrentUser(null);
        set({ user: null, currentPage: 'home' });
      },

      setCurrentPage: (page) => {
        const { user } = get();
        if ((page === 'donor' || page === 'recipient' || page === 'admin') && !user) {
          set({ currentPage: 'auth' });
        } else {
          set({ currentPage: page });
        }
        window.scrollTo(0, 0);
      },

      fetchData: () => {
        const user = storageService.getCurrentUser();
        set({
          user,
          donors: storageService.getDonors(),
          recipients: storageService.getRecipients(),
          availableOrgans: storageService.getOrgans(),
          notifications: user ? storageService.getNotifications(user.uid) : [],
        });
      },

      addDonor: (donorData) => {
        const newDonor = storageService.saveDonor(donorData);
        set((state) => ({ 
          donors: [...state.donors, newDonor],
        }));
        get().fetchData();
      },

      addRecipient: (recipientData) => {
        const newRecipient = storageService.saveRecipient(recipientData);
        set((state) => ({ 
          recipients: [...state.recipients, newRecipient],
        }));
        get().fetchData();
      },

      updateDonorStatus: (id, status) => {
        storageService.updateDonorStatus(id, status);
        get().fetchData();
      },

      updateRecipientStatus: (id, status) => {
        storageService.updateRecipientStatus(id, status);
        get().fetchData();
      },

      deleteRecord: (type, id) => {
        if (type === 'donors') storageService.deleteDonor(id);
        else if (type === 'recipients') storageService.deleteRecipient(id);
        else if (type === 'users') {
          const users = JSON.parse(localStorage.getItem('lifelink_all_users') || '[]');
          const filtered = users.filter((u: any) => u.uid !== id);
          localStorage.setItem('lifelink_all_users', JSON.stringify(filtered));
        }
        get().fetchData();
      },

      addOrgan: (organ) => {
        storageService.saveOrgan(organ);
        set({ availableOrgans: storageService.getOrgans() });
      },

      deleteOrgan: (organ) => {
        storageService.deleteOrgan(organ);
        set({ availableOrgans: storageService.getOrgans() });
      },

      markAsRead: (id) => {
        storageService.markAsRead(id);
        const { user } = get();
        if (user) {
          set({ notifications: storageService.getNotifications(user.uid) });
        }
      },

      updateUserProfile: (profile) => {
        const { user } = get();
        if (!user) return;

        const updatedUser = { ...user, ...profile };
        storageService.setCurrentUser(updatedUser);

        const allUsers = JSON.parse(localStorage.getItem('lifelink_all_users') || '[]');
        const updatedAllUsers = allUsers.map((u: UserProfile) => u.uid === user.uid ? updatedUser : u);
        localStorage.setItem('lifelink_all_users', JSON.stringify(updatedAllUsers));

        set({ user: updatedUser });
        toast.success("Profile updated successfully");
      },
    }),
    {
      name: 'lifelink-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        currentPage: state.currentPage 
      }),
    }
  )
);
