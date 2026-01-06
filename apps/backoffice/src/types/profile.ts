export interface ProfileData {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  bio?: string;
  role: string;
  company: string;
  phone?: string;
  avatar?: string;
  dealershipId?: string;
  dealershipName?: string;
  notifications: {
    inApp: boolean;
    email: boolean;
    sms: boolean;
  };
  frequency: {
    instant: boolean;
    daily: boolean;
    weekly: boolean;
  };
  language: {
    english: boolean;
    french: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ProfileUpdateRequest {
  firstName: string;
  lastName: string;
  name: string;
  bio?: string;
  role: string;
  company: string;
  phone?: string;
  avatar?: string;
  notifications: {
    inApp: boolean;
    email: boolean;
    sms: boolean;
  };
  frequency: {
    instant: boolean;
    daily: boolean;
    weekly: boolean;
  };
  language: {
    english: boolean;
    french: boolean;
  };
  avatarFile?: File;
}

export interface NotificationSettings {
  inApp: boolean;
  email: boolean;
  sms: boolean;
}

export interface FrequencySettings {
  instant: boolean;
  daily: boolean;
  weekly: boolean;
}

export interface LanguageSettings {
  english: boolean;
  french: boolean;
}
