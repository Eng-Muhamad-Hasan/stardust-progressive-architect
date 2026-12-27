export function labelLines(name: string, country: string): string[] {
  let zone = 'world';
  if (country === 'GB') {
    zone = 'home';
  } else if (country === 'FR' || country === 'DE' || country === 'ES' || country === 'IT' || country === 'NL') {
    zone = 'eu';
  }

  const lines = [name.toUpperCase(), country];
  if (zone === 'world') lines.push('CN23 CUSTOMS FORM ATTACHED');
  return lines;
}
