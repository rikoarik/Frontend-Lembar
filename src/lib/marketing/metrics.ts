import { pages, exampleTopics } from './menu';

type Action =
  | 'landing_view'
  | 'school_view'
  | 'example_try'
  | 'cta_click'
  | 'lead_start'
  | 'lead_accepted'
  | 'signup_success'
  | 'assessment_config_started'
  | 'assessment_finalized';
const publicPaths = new Set<string>([
  '/',
  ...Object.values(pages),
  ...exampleTopics.map((item) => item.path),
]);
// The site emits only coarse first-party events. A consent-aware listener can opt in.
// Never forward query strings, assessment IDs, user input or document content.
export function recordMarketing(action: Action, placement?: string) {
  if (typeof window === 'undefined' || process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== 'true') return;
  const page = publicPaths.has(window.location.pathname) ? window.location.pathname : undefined;
  const detail = { action, page, placement };
  window.dispatchEvent(new CustomEvent('forma:marketing', { detail }));
}
