import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { AppearanceContext, isAppearancePreference, palettes, resolveAppearance, type AppearancePreference, type ColorScheme } from '@urbanizago/app-ui/core';

const storageKey = 'urbanizago-web-admin-appearance';
const systemQuery = '(prefers-color-scheme: dark)';

function readPreference(): { preference: AppearancePreference; error: string } {
    try {
        const saved = window.localStorage.getItem(storageKey);
        return { preference: isAppearancePreference(saved) ? saved : 'automatic', error: '' };
    } catch {
        return { preference: 'automatic', error: 'Não foi possível carregar a aparência salva.' };
    }
}

function readSystem(): ColorScheme {
    return window.matchMedia(systemQuery).matches ? 'dark' : 'light';
}

export function WebAppearanceProvider({ children }: { children: ReactNode }) {
    const [initial] = useState(readPreference);
    const [preference, setPreferenceState] = useState(initial.preference);
    const [system, setSystem] = useState<ColorScheme>(readSystem);
    const [error, setError] = useState(initial.error);

    useEffect(() => {
        const media = window.matchMedia(systemQuery);
        const update = () => setSystem(media.matches ? 'dark' : 'light');
        media.addEventListener('change', update);
        update();
        return () => media.removeEventListener('change', update);
    }, []);

    useEffect(() => {
        // Keep open tabs synchronized with changes made in another tab.
        const sync = (event: StorageEvent) => {
            if (event.key !== storageKey && event.key !== null) return;
            if (event.storageArea !== window.localStorage) return;
            setPreferenceState(isAppearancePreference(event.newValue) ? event.newValue : 'automatic');
            setError('');
        };
        window.addEventListener('storage', sync);
        return () => window.removeEventListener('storage', sync);
    }, []);

    const setPreference = useCallback((next: AppearancePreference) => {
        setPreferenceState(next);
        try {
            window.localStorage.setItem(storageKey, next);
            setError('');
        } catch {
            setError('Não foi possível salvar a aparência neste navegador.');
        }
    }, []);

    const scheme = resolveAppearance(preference, system);
    const colors = palettes[scheme];

    // Update native browser controls and the CSS-rendered portions before paint.
    useLayoutEffect(() => {
        const style = document.documentElement.style;
        style.colorScheme = scheme;
        for (const [name, color] of Object.entries(colors)) {
            style.setProperty('--urbaniza-' + name.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase()), color);
        }
    }, [scheme, colors]);

    const value = useMemo(() => ({ scheme, colors, preference, setPreference, error }), [scheme, colors, preference, setPreference, error]);
    return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}
