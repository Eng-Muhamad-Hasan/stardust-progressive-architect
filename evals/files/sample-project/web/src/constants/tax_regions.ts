export const TAX_REGIONS = [
  { code: 'CA', label: 'California', rate: 0.0725 },
  { code: 'NY', label: 'New York', rate: 0.08875 },
  { code: 'TX', label: 'Texas', rate: 0.0625 },
  { code: 'WA', label: 'Washington', rate: 0.065 },
  { code: 'FL', label: 'Florida', rate: 0.06 },
] as const;

export type TaxRegionCode = (typeof TAX_REGIONS)[number]['code'];

/** Applied when an order ships somewhere we have no specific rate for. */
export const DEFAULT_TAX_RATE = 0.05;
