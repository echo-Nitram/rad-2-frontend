// Plurales correctos: pl(1, 'día hábil', 'días hábiles') → "1 día hábil".
export const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`
