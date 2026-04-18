import { Donor, Recipient, UserProfile, Status, AppNotification, BloodGroup } from "@/types";
import { toast } from "sonner";
import { telegramService } from "@/services/telegramService";

const STORAGE_KEYS = {
  DONORS: "lifelink_donors",
  RECIPIENTS: "lifelink_recipients",
  USER: "lifelink_user",
  ORGANS: "lifelink_organs",
  ADMIN_KEY: "lifelink_admin_secret",
  NOTIFICATIONS: "lifelink_notifications",
};

// Initial mock data if empty
const DEFAULT_ADMIN_KEY = "LL-ADMIN-2026";
const DEFAULT_ORGANS = ['Heart', 'Liver', 'Kidney', 'Lung', 'Pancreas', 'Intestine', 'Cornea', 'Skin', 'Bone'];
const INITIAL_DONORS: Donor[] = [];
const INITIAL_RECIPIENTS: Recipient[] = [];
import { v4 as uuidv4 } from 'uuid';

export const storageService = {
  getDonors: (): Donor[] => {
    const data = localStorage.getItem(STORAGE_KEYS.DONORS);
    return data ? JSON.parse(data) : INITIAL_DONORS;
  },

  saveDonor: (donor: Omit<Donor, "id" | "status" | "createdAt">): Donor => {
    const donors = storageService.getDonors();
    const newDonor: Donor = {
      ...donor,
      id: uuidv4(),
      status: "pending",
      createdAt: Date.now(),
    };
    donors.push(newDonor);
    localStorage.setItem(STORAGE_KEYS.DONORS, JSON.stringify(donors));

    // Check for matching recipients
    storageService.checkForDonorMatches(newDonor);

    return newDonor;
  },

  checkForDonorMatches: (donor: Donor) => {
    const recipients = storageService.getRecipients();
    const matches = recipients.filter(r =>
      r.bloodGroup === donor.bloodGroup &&
      donor.organs.includes(r.organNeeded)
    );

    matches.forEach(recipient => {
      storageService.addNotification({
        userId: recipient.uid,
        title: "Match Found!",
        message: `A donor with blood group ${donor.bloodGroup} has registered ${recipient.organNeeded}.`,
        type: 'match'
      });

      // Telegram Notification
      storageService.sendTelegramToUser(recipient.uid, `🚨 *Match Found!* \nA donor with blood group ${donor.bloodGroup} has registered ${recipient.organNeeded}. Check your LifeLink dashboard for details.`);

      // Also notify the admin
      storageService.notifyAdmins("New Potential Match", `Donor ${donor.name} matches Recipient ${recipient.name} for ${recipient.organNeeded}.`);
    });
  },

  updateDonorStatus: (id: string, status: Status) => {
    const donors = storageService.getDonors();
    const index = donors.findIndex((d) => d.id === id);
    if (index !== -1) {
      const donor = donors[index];
      donors[index].status = status;
      localStorage.setItem(STORAGE_KEYS.DONORS, JSON.stringify(donors));

      // Notify donor
      storageService.addNotification({
        userId: donor.uid,
        title: "Registration Update",
        message: `Your donor registration for ${donor.organs.join(", ")} is now ${status}.`,
        type: 'update'
      });

      storageService.sendTelegramToUser(donor.uid, `📋 *LifeLink Update* \nYour donor registration for ${donor.organs.join(", ")} is now *${status.toUpperCase()}*.`);
    }
  },

  deleteDonor: (id: string) => {
    const donors = storageService.getDonors();
    const filtered = donors.filter((d) => d.id !== id);
    localStorage.setItem(STORAGE_KEYS.DONORS, JSON.stringify(filtered));
  },

  getRecipients: (): Recipient[] => {
    const data = localStorage.getItem(STORAGE_KEYS.RECIPIENTS);
    return data ? JSON.parse(data) : INITIAL_RECIPIENTS;
  },

  saveRecipient: (recipient: Omit<Recipient, "id" | "status" | "createdAt">): Recipient => {
    const recipients = storageService.getRecipients();
    const newRecipient: Recipient = {
      ...recipient,
      id: uuidv4(),
      status: "pending",
      createdAt: Date.now(),
    };
    recipients.push(newRecipient);
    localStorage.setItem(STORAGE_KEYS.RECIPIENTS, JSON.stringify(recipients));

    // Check for matching donors
    storageService.checkForRecipientMatches(newRecipient);

    return newRecipient;
  },

  checkForRecipientMatches: (recipient: Recipient) => {
    const donors = storageService.getDonors();
    const matches = donors.filter(d =>
      d.bloodGroup === recipient.bloodGroup &&
      d.organs.includes(recipient.organNeeded)
    );

    if (matches.length > 0) {
      storageService.addNotification({
        userId: recipient.uid,
        title: "Good News!",
        message: `We found ${matches.length} matching donor(s) for your ${recipient.organNeeded} request.`,
        type: 'match'
      });

      storageService.sendTelegramToUser(recipient.uid, `✨ *LifeLink Match* \nGood News! We found ${matches.length} matching donor(s) for your ${recipient.organNeeded} request.`);

      storageService.notifyAdmins("Recipient Match Found", `Recipient ${recipient.name} matched with ${matches.length} existing donors for ${recipient.organNeeded}.`);
    }
  },

  updateRecipientStatus: (id: string, status: Status) => {
    const recipients = storageService.getRecipients();
    const index = recipients.findIndex((r) => r.id === id);
    if (index !== -1) {
      const recipient = recipients[index];
      recipients[index].status = status;
      localStorage.setItem(STORAGE_KEYS.RECIPIENTS, JSON.stringify(recipients));

      // Notify recipient
      storageService.addNotification({
        userId: recipient.uid,
        title: "Status Update",
        message: `Your request for ${recipient.organNeeded} is now ${status}.`,
        type: 'update'
      });

      storageService.sendTelegramToUser(recipient.uid, `📋 *LifeLink Update* \nYour request for ${recipient.organNeeded} is now *${status.toUpperCase()}*.`);
    }
  },

  deleteRecipient: (id: string) => {
    const recipients = storageService.getRecipients();
    const filtered = recipients.filter((r) => r.id !== id);
    localStorage.setItem(STORAGE_KEYS.RECIPIENTS, JSON.stringify(filtered));
  },

  getCurrentUser: (): UserProfile | null => {
    const data = localStorage.getItem(STORAGE_KEYS.USER);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser: (user: UserProfile | null) => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  },

  getOrgans: (): string[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ORGANS);
    return data ? JSON.parse(data) : DEFAULT_ORGANS;
  },

  saveOrgan: (organ: string) => {
    const organs = storageService.getOrgans();
    if (!organs.includes(organ)) {
      organs.push(organ);
      localStorage.setItem(STORAGE_KEYS.ORGANS, JSON.stringify(organs));
    }
  },

  deleteOrgan: (organ: string) => {
    const organs = storageService.getOrgans();
    const filtered = organs.filter(o => o !== organ);
    localStorage.setItem(STORAGE_KEYS.ORGANS, JSON.stringify(filtered));
  },

  getAdminSecret: (): string => {
    return localStorage.getItem(STORAGE_KEYS.ADMIN_KEY) || DEFAULT_ADMIN_KEY;
  },

  setAdminSecret: (key: string) => {
    localStorage.setItem(STORAGE_KEYS.ADMIN_KEY, key);
  },

  getNotifications: (userId: string): AppNotification[] => {
    const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    const allNotifications: AppNotification[] = data ? JSON.parse(data) : [];
    return allNotifications.filter(n => n.userId === userId).sort((a, b) => b.createdAt - a.createdAt);
  },

  addNotification: (notification: Omit<AppNotification, "id" | "read" | "createdAt">) => {
    const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    const allNotifications: AppNotification[] = data ? JSON.parse(data) : [];
    const newNotification: AppNotification = {
      ...notification,
      id: uuidv4(),
      read: false,
      createdAt: Date.now(),
    };
    allNotifications.push(newNotification);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(allNotifications));

    // Immediate toast for current user if they are the recipient
    const currentUser = storageService.getCurrentUser();
    if (currentUser?.uid === notification.userId) {
      toast.success(notification.title, {
        description: notification.message
      });
    }
  },

  markAsRead: (id: string) => {
    const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    const allNotifications: AppNotification[] = data ? JSON.parse(data) : [];
    const index = allNotifications.findIndex(n => n.id === id);
    if (index !== -1) {
      allNotifications[index].read = true;
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(allNotifications));
    }
  },

  notifyAdmins: (title: string, message: string) => {
    const users = JSON.parse(localStorage.getItem('lifelink_all_users') || '[]');
    const admins = users.filter((u: any) => u.role === 'admin');
    admins.forEach((admin: any) => {
      storageService.addNotification({
        userId: admin.uid,
        title,
        message,
        type: 'match'
      });

      // System Telegram for admins
      telegramService.sendNotification(`🛡 *Admin Notification* \n*${title}*: ${message}`, admin.telegramChatId);
    });
  },

  sendTelegramToUser: async (userId: string, message: string) => {
    const users = JSON.parse(localStorage.getItem('lifelink_all_users') || '[]');
    const user = users.find((u: any) => u.uid === userId);
    if (user?.telegramEnabled && user?.telegramChatId) {
      const result = await telegramService.sendNotification(message, user.telegramChatId);
      if ((result as any).error) {
        console.warn(`Telegram delivery failed for user ${userId}:`, (result as any).error);
        // Only toast if it's the current user
        const currentUser = storageService.getCurrentUser();
        if (currentUser?.uid === userId) {
          toast.error("Telegram delivery failed", {
            description: "Please check your Chat ID in profile settings."
          });
        }
      }
    }
  },
};
