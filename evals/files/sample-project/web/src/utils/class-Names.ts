type ClassValue = string | false | null | undefined;

/** Joins the truthy class names: cx('a', open && 'a--open'). */
export function cx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ');
}
