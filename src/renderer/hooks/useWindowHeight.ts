import { useEffect, useRef } from 'react';
import { api } from '../lib/api';

/** Keeps the native window exactly as tall as its content. */
export function useWindowHeight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => api.window.setHeight(Math.ceil(element.offsetHeight)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return ref;
}
