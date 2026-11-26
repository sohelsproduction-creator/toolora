const e = import.meta.env;
export const site = {
  name: 'Toolora', tagline: 'Your Files. Your Tools. One Place.',
  url: (e.VITE_SITE_URL as string) || 'https://your-domain.com',
  email: (e.VITE_CONTACT_EMAIL as string) || 'you@example.com',
  business: (e.VITE_BUSINESS_NAME as string) || 'Your Business Name',
  maxFileMB: Number(e.VITE_MAX_FILE_MB) || 100,
};
