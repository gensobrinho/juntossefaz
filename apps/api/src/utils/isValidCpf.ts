function getCheckDigit(digits: string): number {
  const sum = [...digits].reduce(
    (total, digit, index) => total + Number(digit) * (digits.length + 1 - index),
    0,
  );
  return ((sum * 10) % 11) % 10;
}

export function isValidCpf(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) {
    return false;
  }
  return (
    getCheckDigit(cpf.slice(0, 9)) === Number(cpf[9]) &&
    getCheckDigit(cpf.slice(0, 10)) === Number(cpf[10])
  );
}
