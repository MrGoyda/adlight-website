import { cn } from "@/lib/utils";

interface MapSourceIconProps {
  source: string;
  className?: string;
}

export function MapSourceIcon({ source, className }: MapSourceIconProps) {
  const key = source.toLowerCase();

  if (key.includes("2gis") || key.includes("гис")) {
    return (
      <svg
        viewBox="0 0 24 24"
        className={cn("h-3.5 w-3.5 shrink-0", className)}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="11" fill="#00B159" />
        <path
          d="M7.5 15.5c1.5-4 4-6.5 8-7.5-1.2 2.2-2.1 4.5-2.6 7.5H7.5z"
          fill="#fff"
        />
      </svg>
    );
  }

  if (key.includes("yandex") || key.includes("яндекс")) {
    return (
      <svg
        viewBox="0 0 24 24"
        className={cn("h-3.5 w-3.5 shrink-0", className)}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="11" fill="#FC3F1D" />
        <path
          d="M13.3 18h-2v-4.7L7.8 6h2.2l2.6 5.6L15.1 6h2.1l-3.9 7.3V18z"
          fill="#fff"
        />
      </svg>
    );
  }

  if (key.includes("google")) {
    return (
      <svg
        viewBox="0 0 24 24"
        className={cn("h-3.5 w-3.5 shrink-0", className)}
        aria-hidden="true"
      >
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
    );
  }

  return null;
}
