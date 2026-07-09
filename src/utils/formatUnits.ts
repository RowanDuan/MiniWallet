function parseUnitValue(value: bigint | string): bigint {
  if (typeof value === "bigint") {
    return value
  }

  const trimmed = value.trim()
  if (!trimmed) {
    throw new Error("value must not be empty")
  }

  return BigInt(trimmed)
}

/**
 * Convert smallest-unit amount (e.g. wei) to a human-readable decimal string.
 */
export function formatUnits(value: bigint | string, decimals: number): string {
  if (!Number.isInteger(decimals) || decimals < 0) {
    throw new Error("decimals must be a non-negative integer")
  }

  const amount = parseUnitValue(value)

  if (decimals === 0) {
    return amount.toString()
  }

  const divisor = 10n ** BigInt(decimals)
  const integer = amount / divisor
  const fraction = amount % divisor

  if (fraction === 0n) {
    return integer.toString()
  }

  const fractionStr = fraction
    .toString()
    .padStart(decimals, "0")
    .replace(/0+$/, "")

  return `${integer}.${fractionStr}`
}
