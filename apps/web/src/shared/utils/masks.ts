export const onlyDigits = (value: string) => value.replace(/\D/g, '');

export function maskCpf(value: string): string {
  return onlyDigits(value)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function maskPhone(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 2) {
    return digits;
  }
  const prefixEnd = digits.length > 10 ? 7 : 6;
  const suffix = digits.slice(prefixEnd);
  return `(${digits.slice(0, 2)}) ${digits.slice(2, prefixEnd)}${suffix ? `-${suffix}` : ''}`;
}

export function maskZipCode(value: string): string {
  return onlyDigits(value).slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2');
}

export function maskCardNumber(value: string): string {
  return onlyDigits(value).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function maskExpiry(value: string): string {
  return onlyDigits(value).slice(0, 4).replace(/(\d{2})(\d)/, '$1/$2');
}

export const parseCents = (value: string) => Number(onlyDigits(value).slice(0, 9));
