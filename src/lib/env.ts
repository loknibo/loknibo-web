import { z } from "zod";

const trailingSlashPattern = /\/$/;

const clientEnvironmentShape = {
  VITE_LOKNIBO_ENV: z.enum(["development", "production"]),
  VITE_APP_URL: z.url(),
  VITE_API_BASE_URL: z.url(),
  // Optional: when absent Google sign-in is disabled (googleClientId resolves to
  // null), so it need not be set just to deploy.
  VITE_GOOGLE_CLIENT_ID: z.string().optional().default(""),
  // Browser-safe Maps key. Optional: when absent the onboarding location step
  // degrades to a plain text area input instead of the Google Maps picker.
  VITE_GOOGLE_MAPS_API_KEY: z.string().optional().default(""),
};

const clientEnvironmentSchema = z.object(clientEnvironmentShape).transform((value) => ({
  environment: value.VITE_LOKNIBO_ENV,
  appUrl: value.VITE_APP_URL.replace(trailingSlashPattern, ""),
  apiBaseUrl: value.VITE_API_BASE_URL.replace(trailingSlashPattern, ""),
  googleClientId: value.VITE_GOOGLE_CLIENT_ID || null,
  googleMapsApiKey: value.VITE_GOOGLE_MAPS_API_KEY || null,
}));

const environmentSchema = z.object({
  ...clientEnvironmentShape,
  LOKNIBO_SESSION_COOKIE_NAME: z
    .string()
    .trim()
    .min(1)
    .regex(/^[A-Za-z0-9_.-]+$/, "Session cookie name contains invalid characters."),
});

export type ClientEnvironment = Readonly<z.output<typeof clientEnvironmentSchema>>;

export function parseEnvironment(raw: Record<string, unknown>) {
  return environmentSchema.safeParse(raw);
}

let clientEnvironment: ClientEnvironment | undefined;

export function getClientEnvironment(): ClientEnvironment {
  if (clientEnvironment) {
    return clientEnvironment;
  }

  const result = clientEnvironmentSchema.safeParse(import.meta.env);
  if (!result.success) {
    const issues = result.error.issues
      .map(({ path, message }) => `${path.join(".")}: ${message}`)
      .join("; ");
    throw new Error(`Invalid Loknibo environment configuration: ${issues}`);
  }

  clientEnvironment = result.data;
  return clientEnvironment;
}
