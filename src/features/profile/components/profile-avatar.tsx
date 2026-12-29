import { cn } from "cn";

const whitespacePattern = /\s+/;

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(whitespacePattern)
    .filter((part) => part.length > 0);

  if (parts.length === 0) {
    return "";
  }

  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "";

  return `${first}${last}`.toUpperCase();
}

type ProfileAvatarProps = {
  avatarUrl: string | null;
  // Accessible image description for an uploaded picture.
  alt: string;
  // Hidden from assistive tech: the initials are decorative and the adjacent
  // name already conveys identity.
  name: string;
  className?: string;
};

export function ProfileAvatar({ alt, avatarUrl, className, name }: ProfileAvatarProps) {
  const initials = getInitials(name);

  return (
    <span
      className={cn(
        "grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-base font-medium text-muted-foreground ring-1 ring-foreground/10 select-none",
        className,
      )}
    >
      {avatarUrl ? (
        <img alt={alt} className="size-full object-cover" src={avatarUrl} />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </span>
  );
}
