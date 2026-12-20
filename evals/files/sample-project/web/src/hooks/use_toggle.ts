'use client';

import { useCallback, useState } from 'react';

export function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn((value) => !value), []);
  const open = useCallback(() => setOn(true), []);
  const close = useCallback(() => setOn(false), []);
  return { on, toggle, open, close };
}
