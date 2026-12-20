import { DEFAULT_CURRENCY } from '@/constants/Currency-Codes';
import { formatCurrency } from '@/utils/helpers';

interface PriceTagProps {
  cents: number;
  currency?: string;
  strike?: boolean;
}

export default function PriceTag({ cents, currency = DEFAULT_CURRENCY, strike = false }: PriceTagProps) {
  const text = formatCurrency(cents, currency);
  return strike ? <s className="price price--old">{text}</s> : <span className="price">{text}</span>;
}
