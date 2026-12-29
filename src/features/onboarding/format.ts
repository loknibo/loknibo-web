export function formatOnboardingPhone(value: string): string {
  const national = value.startsWith("0") ? value.slice(1) : value;

  if (national.length === 10) {
    return `+880 ${national.slice(0, 4)}-${national.slice(4)}`;
  }

  return `+880 ${national}`;
}
