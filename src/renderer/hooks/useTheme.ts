import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { applyTheme, loadTheme } from '../lib/theme';

export function useTheme() {
  const [theme, setTheme] = useState(loadTheme);
  useEffect(() => {
    applyTheme(theme);
    api.setTheme(theme);
  }, [theme]);
  return [theme, setTheme] as const;
}
