export const pageTranslationKeys = {
  about: {
    title: "marketing:meta.about.title",
    description: "marketing:meta.about.description",
  },
  account: {
    title: "profile:account.title",
    description: "profile:account.description",
  },
  discover: {
    title: "marketing:meta.discover.title",
    description: "marketing:meta.discover.description",
  },
  forgotPassword: {
    title: "auth:forgotPassword.title",
    description: "auth:forgotPassword.description",
  },
  forProfessionals: {
    title: "marketing:meta.forProfessionals.title",
    description: "marketing:meta.forProfessionals.description",
  },
  googleCallback: {
    title: "auth:googleCallback.title",
    description: "auth:googleCallback.description",
  },
  home: {
    title: "home:meta.title",
    description: "home:meta.description",
  },
  howItWorks: {
    title: "marketing:meta.howItWorks.title",
    description: "marketing:meta.howItWorks.description",
  },
  jobDetails: {
    title: "jobs:jobDetails.title",
    description: "jobs:jobDetails.description",
  },
  jobs: {
    title: "jobs:jobs.title",
    description: "jobs:jobs.description",
  },
  login: {
    title: "auth:login.title",
    description: "auth:login.description",
  },
  onboarding: {
    title: "auth:onboarding.title",
    description: "auth:onboarding.description",
  },
  privacy: {
    title: "legal:privacy.title",
    description: "legal:privacy.description",
  },
  profile: {
    title: "profile:profile.title",
    description: "profile:profile.description",
  },
  provider: {
    title: "profile:provider.title",
    description: "profile:provider.description",
  },
  register: {
    title: "auth:register.title",
    description: "auth:register.description",
  },
  resetPassword: {
    title: "auth:resetPassword.title",
    description: "auth:resetPassword.description",
  },
  seeker: {
    title: "profile:seeker.title",
    description: "profile:seeker.description",
  },
  settings: {
    title: "settings:title",
    description: "settings:description",
  },
  terms: {
    title: "legal:terms.title",
    description: "legal:terms.description",
  },
  verifyEmail: {
    title: "auth:verify.emailTitle",
    description: "auth:verify.registerDescription",
  },
  verifyEmailLogin: {
    title: "auth:verify.emailTitle",
    description: "auth:verify.loginDescription",
  },
  verifyPhone: {
    title: "auth:verify.phoneTitle",
    description: "auth:verify.registerDescription",
  },
  verifyPhoneLogin: {
    title: "auth:verify.phoneTitle",
    description: "auth:verify.loginDescription",
  },
  workers: {
    title: "jobs:workers.title",
    description: "jobs:workers.description",
  },
  workspace: {
    title: "profile:workspace.title",
    description: "profile:workspace.description",
  },
} as const;

export type PageTranslationKey = keyof typeof pageTranslationKeys;
