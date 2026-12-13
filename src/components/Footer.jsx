import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import {
  AUTHOR_NAME,
  GITHUB_URL,
  LINKEDIN_URL,
  PLAY_STORE_DEV_URL,
  SUPPORT_EMAIL,
} from '../config/site';

function GooglePlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M3.6 2.3A1.5 1.5 0 0 0 3 3.5v17a1.5 1.5 0 0 0 .6 1.2l.1.1 9.5-9.5v-.2L3.7 2.2l-.1.1z" />
      <path fill="#34A853" d="m16.4 15.5-3.2-3.2v-.2l3.2-3.2.1.1 3.7 2.1c1.1.6 1.1 1.6 0 2.2l-3.7 2.1-.1.1z" />
      <path fill="#FBBC05" d="M16.5 15.4 13.2 12 3.6 21.6c.4.4 1 .4 1.7 0l11.2-6.2z" />
      <path fill="#EA4335" d="M16.5 8.6 5.3 2.4c-.7-.4-1.3-.4-1.7 0L13.2 12l3.3-3.4z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0 text-zinc-900" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <rect width="24" height="24" rx="5" fill="#0A66C2" />
      <path
        fill="#fff"
        d="M7.5 9.5H5V19h2.5V9.5zM6.25 5.25a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM19 13.4c0-2.6-1.4-4-3.4-4-1.5 0-2.3.8-2.7 1.4V9.5H10.5V19H13v-5c0-1.3.3-2.5 1.8-2.5 1.5 0 1.7 1.3 1.7 2.6V19H19v-5.6z"
      />
    </svg>
  );
}

const SOCIAL_ICON_LINKS = [
  { href: PLAY_STORE_DEV_URL, label: 'Solomon J on Google Play', title: 'Google Play', Icon: GooglePlayIcon },
  { href: GITHUB_URL, label: 'Solomon J on GitHub', title: 'GitHub', Icon: GitHubIcon },
  { href: LINKEDIN_URL, label: 'Solomon J on LinkedIn', title: 'LinkedIn', Icon: LinkedInIcon },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-200/80 bg-zinc-50/70 py-5">
      <div className="mx-auto flex w-full max-w-[1520px] flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-500">
          <span className="font-medium text-zinc-700">
            &copy; {year} {AUTHOR_NAME}
          </span>
          <span className="text-zinc-300" aria-hidden="true">/</span>
          <Link to="/changelogs" className="transition-colors hover:text-zinc-950">
            Changelogs
          </Link>
          <span className="text-zinc-300" aria-hidden="true">/</span>
          <Link to="/roadmap" className="transition-colors hover:text-zinc-950">
            Roadmap
          </Link>
          <span className="text-zinc-300" aria-hidden="true">/</span>
          <Link to="/features" className="transition-colors hover:text-zinc-950">
            Features
          </Link>
          <span className="text-zinc-300" aria-hidden="true">/</span>
          <Link to="/bugs" className="transition-colors hover:text-zinc-950">
            Bugs
          </Link>
          <span className="text-zinc-300" aria-hidden="true">/</span>
          <Link to="/resources" className="transition-colors hover:text-zinc-950">
            Resources
          </Link>
          <span className="text-zinc-300" aria-hidden="true">/</span>
          <Link to="/privacy" className="transition-colors hover:text-zinc-950">
            Privacy
          </Link>
          <span className="text-zinc-300" aria-hidden="true">/</span>
          <Link to="/contact" className="transition-colors hover:text-zinc-950">
            Contact
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SOCIAL_ICON_LINKS.map((item) => {
            const SocialIcon = item.Icon;
            return (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                title={item.title}
                aria-label={item.label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-2xs transition-all hover:-translate-y-0.5 hover:border-zinc-400 hover:shadow-xs"
              >
                <SocialIcon />
              </a>
            );
          })}

          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 font-mono text-xs font-medium text-zinc-700 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-zinc-950 hover:text-zinc-950"
          >
            <Mail className="h-3.5 w-3.5 text-zinc-500" />
            <span>{SUPPORT_EMAIL}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
