import { Option } from "../monad"

export function binarySearch<T>(xs: T[], compare: (x: T) => number): Option<T> {
  if (xs.length === 0) {
    return Option.none()
  }

  let left = 0,
    right = xs.length - 1
  while (left <= right) {
    const mid = Math.trunc((left + right) / 2)
    const compareResult = compare(xs[mid] as T)
    if (compareResult < 0) {
      left = mid + 1
    } else if (compareResult > 0) {
      right = mid - 1
    } else {
      return Option.some(xs[mid] as T)
    }
  }
  return Option.none()
}
