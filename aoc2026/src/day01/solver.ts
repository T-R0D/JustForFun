import { product } from "../itertools"
import { Result } from "../monad"

export class Solver {
  solvePartOne(input: string): Result<string, any> {
    const TOP_IDS = 3

    return parseInput(input).map((ids) => {
      const idCounts = countIds(ids)
      const mostCommonIds = takeNMostCommonIds(idCounts, TOP_IDS)
      return product(mostCommonIds).toString()
    })
  }

  solvePartTwo(input: string): Result<string, any> {
    const BOTTOM_IDS = 3

    return parseInput(input).map((ids) => {
      const idCounts = countIds(ids)
      const leastCommonIds = takeNLeastCommonIds(idCounts, BOTTOM_IDS)
      return product(leastCommonIds).toString()
    })
  }
}

function parseInput(input: string): Result<number[], string> {
  return Result.sum(
    input.split("\n").map((line, i) => {
      return Result.try(() => parseInt(line, 10)).mapError(
        () => `line ${i} was not a valid number ("${line}")`,
      )
    }),
  )
}

function countIds(ids: number[]): Map<number, number> {
  const counts = new Map<number, number>()
  for (const id of ids) {
    const count = counts.get(id) ?? 0
    counts.set(id, count + 1)
  }
  return counts
}

function takeNMostCommonIds(counts: Map<number, number>, n: number): number[] {
  return counts
    .entries()
    .toArray()
    .toSorted(([_a, countA], [_b, countB]) => countB - countA)
    [Symbol.iterator]()
    .take(n)
    .map(([id]) => id)
    .toArray()
}

function takeNLeastCommonIds(counts: Map<number, number>, n: number): number[] {
  return counts
    .entries()
    .toArray()
    .toSorted(([_a, countA], [_b, countB]) => countA - countB)
    [Symbol.iterator]()
    .take(n)
    .map(([id]) => id)
    .toArray()
}
