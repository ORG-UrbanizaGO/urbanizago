import { createContext, useContext } from 'react';
import { colors as brandColors } from '@urbanizago/ui-tokens';

export type AppearancePreference = 'light' | 'dark' | 'automatic';
export type ColorScheme = 'light' | 'dark';

export function isAppearancePreference(value: unknown): value is AppearancePreference {
    return value === 'light' || value === 'dark' || value === 'automatic';
}

export function resolveAppearance(preference: AppearancePreference, system: ColorScheme | null | undefined): ColorScheme {
    return preference === 'automatic' ? (system === 'dark' ? 'dark' : 'light') : preference;
}

export const lightColors = {
    ...brandColors,
    onPrimary: '#FFFFFF',
    onDanger: '#FFFFFF',
    dangerSurface: '#FDECEA',
    header: brandColors.primary,
    headerText: '#FFFFFF',
    hero: '#D8EFDF',
};
export type AppColors = { [K in keyof typeof lightColors]: string };

export const darkColors: AppColors = {
    ...lightColors,
    primary: '#70DCA0', primaryDark: '#8EE5B1', primaryLight: '#243B30',
    brand: '#70DCA0', background: '#111A17', surface: '#1B2723',
    text: '#EDF5F0', muted: '#B1C2B8', border: '#40524A',
    sidebar: '#101D19', sidebarText: '#EDF5F0',
    success: '#86E0A1', warning: '#F8C875', danger: '#FCA5A5', info: '#91D5FF',
    bronze: '#DDA77B', silver: '#C2CDD5', gold: '#F3CE6B',
    onPrimary: '#10271B', onDanger: '#451616', dangerSurface: '#472522',
    header: '#1B3529', headerText: '#EDF5F0', hero: '#243B30',
};

export const palettes: Record<ColorScheme, AppColors> = { light: lightColors, dark: darkColors };

type AppearanceSettings = {
    scheme: ColorScheme;
    colors: AppColors;
    preference: AppearancePreference;
    setPreference?: (preference: AppearancePreference) => void;
    error?: string;
};

// Native and web each provide the preference using their platform storage.
export const AppearanceContext = createContext<AppearanceSettings>({
    scheme: 'light', colors: lightColors, preference: 'light',
});
export const useAppearance = () => useContext(AppearanceContext);
