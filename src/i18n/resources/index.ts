import authBn from "./bn/auth.json";
import commonBn from "./bn/common.json";
import errorsBn from "./bn/errors.json";
import homeBn from "./bn/home.json";
import jobsBn from "./bn/jobs.json";
import legalBn from "./bn/legal.json";
import marketingBn from "./bn/marketing.json";
import navigationBn from "./bn/navigation.json";
import notificationsBn from "./bn/notifications.json";
import profileBn from "./bn/profile.json";
import providerBn from "./bn/provider.json";
import seekerBn from "./bn/seeker.json";
import settingsBn from "./bn/settings.json";
import validationBn from "./bn/validation.json";
import authEn from "./en/auth.json";
import commonEn from "./en/common.json";
import errorsEn from "./en/errors.json";
import homeEn from "./en/home.json";
import jobsEn from "./en/jobs.json";
import legalEn from "./en/legal.json";
import marketingEn from "./en/marketing.json";
import navigationEn from "./en/navigation.json";
import notificationsEn from "./en/notifications.json";
import profileEn from "./en/profile.json";
import providerEn from "./en/provider.json";
import seekerEn from "./en/seeker.json";
import settingsEn from "./en/settings.json";
import validationEn from "./en/validation.json";

export const resources = {
  en: {
    auth: authEn,
    common: commonEn,
    errors: errorsEn,
    home: homeEn,
    jobs: jobsEn,
    legal: legalEn,
    marketing: marketingEn,
    navigation: navigationEn,
    notifications: notificationsEn,
    profile: profileEn,
    provider: providerEn,
    seeker: seekerEn,
    settings: settingsEn,
    validation: validationEn,
  },
  bn: {
    auth: authBn,
    common: commonBn,
    errors: errorsBn,
    home: homeBn,
    jobs: jobsBn,
    legal: legalBn,
    marketing: marketingBn,
    navigation: navigationBn,
    notifications: notificationsBn,
    profile: profileBn,
    provider: providerBn,
    seeker: seekerBn,
    settings: settingsBn,
    validation: validationBn,
  },
} as const;

export type TranslationResources = (typeof resources)["en"];
