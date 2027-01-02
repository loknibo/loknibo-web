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
  providerOverview: {
    title: "provider:meta.overview.title",
    description: "provider:meta.overview.description",
  },
  providerOnboarding: {
    title: "provider:meta.onboarding.title",
    description: "provider:meta.onboarding.description",
  },
  providerGigs: {
    title: "provider:meta.gigs.title",
    description: "provider:meta.gigs.description",
  },
  providerGigNew: {
    title: "provider:meta.gigNew.title",
    description: "provider:meta.gigNew.description",
  },
  providerGigDetail: {
    title: "provider:meta.gigDetail.title",
    description: "provider:meta.gigDetail.description",
  },
  providerGigEdit: {
    title: "provider:meta.gigEdit.title",
    description: "provider:meta.gigEdit.description",
  },
  providerRequests: {
    title: "provider:meta.requests.title",
    description: "provider:meta.requests.description",
  },
  providerJobs: {
    title: "provider:meta.jobs.title",
    description: "provider:meta.jobs.description",
  },
  providerAvailability: {
    title: "provider:meta.availability.title",
    description: "provider:meta.availability.description",
  },
  providerProfile: {
    title: "provider:meta.profile.title",
    description: "provider:meta.profile.description",
  },
  providerProfilePreview: {
    title: "provider:meta.profilePreview.title",
    description: "provider:meta.profilePreview.description",
  },
  providerSettings: {
    title: "provider:meta.settings.title",
    description: "provider:meta.settings.description",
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
  seekerHome: {
    title: "seeker:meta.home.title",
    description: "seeker:meta.home.description",
  },
  seekerSearch: {
    title: "seeker:meta.search.title",
    description: "seeker:meta.search.description",
  },
  seekerCategories: {
    title: "seeker:meta.categories.title",
    description: "seeker:meta.categories.description",
  },
  seekerCategory: {
    title: "seeker:meta.category.title",
    description: "seeker:meta.category.description",
  },
  seekerProvider: {
    title: "seeker:meta.provider.title",
    description: "seeker:meta.provider.description",
  },
  seekerRequests: {
    title: "seeker:meta.requests.title",
    description: "seeker:meta.requests.description",
  },
  seekerRequestNew: {
    title: "seeker:meta.requestNew.title",
    description: "seeker:meta.requestNew.description",
  },
  seekerRequestDetails: {
    title: "seeker:meta.requestDetails.title",
    description: "seeker:meta.requestDetails.description",
  },
  seekerSaved: {
    title: "seeker:meta.saved.title",
    description: "seeker:meta.saved.description",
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
