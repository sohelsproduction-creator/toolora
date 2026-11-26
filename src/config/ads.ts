// All placements are OFF. Enable only after your ad network approves your account.
// Put the network-provided script URL in `scriptSrc`; never invent ad code.
export const ads = {
  enabled: false,
  slots: {
    homeBanner: { enabled: false, minHeight: 90, scriptSrc: '' },
    toolFooter: { enabled: false, minHeight: 250, scriptSrc: '' },
  },
} as const;
export type AdSlotName = keyof typeof ads.slots;
