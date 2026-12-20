function flag(value: string | undefined): boolean {
  return value === 'true' || value === '1';
}

export const FEATURE_FLAGS = {
  newDashboard: flag(process.env.FEATURE_NEW_DASHBOARD),
};

export type FeatureFlag = keyof typeof FEATURE_FLAGS;

export function isEnabled(name: FeatureFlag): boolean {
  return FEATURE_FLAGS[name];
}
