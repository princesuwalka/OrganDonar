export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type OrganType = string;
// Default types: 'Heart' | 'Liver' | 'Kidney' | 'Lung' | 'Pancreas' | 'Intestine' | 'Cornea' | 'Skin' | 'Bone'

export type Status = 'pending' | 'verified' | 'matched' | 'rejected';

export type Urgency = 'low' | 'medium' | 'high';

export interface Donor {
  id: string;
  name: string;
  email: string;
  phone: string;
  bloodGroup: BloodGroup;
  organs: OrganType[];
  location: string;
  latitude?: number;
  longitude?: number;
  status: Status;
  createdAt: number;
  uid: string;
}

export interface Recipient {
  id: string;
  name: string;
  email: string;
  phone: string;
  bloodGroup: BloodGroup;
  organNeeded: OrganType;
  urgency: Urgency;
  location: string;
  latitude?: number;
  longitude?: number;
  status: Status;
  createdAt: number;
  uid: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  password?: string;
  role: 'donor' | 'recipient' | 'admin';
  name: string;
  phone?: string;
  bloodGroup?: BloodGroup;
  location?: string;
  latitude?: number;
  longitude?: number;
  telegramChatId?: string;
  telegramEnabled?: boolean;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'match' | 'system' | 'update';
  read: boolean;
  createdAt: number;
}
