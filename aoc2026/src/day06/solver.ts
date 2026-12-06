import { Result } from "../monad"
import { Dequeue } from "../queue"
import { basicGraphSearch, type SearchStateAndPath } from "../search"
import { LINE_ENDING } from "../string"
import { range } from "../utils"

export class Solver {
  readonly targetId: number
  readonly anchors: [number, [number, number]][]

  constructor(
    targetId: number = DEFAULT_TARGET_ID,
    anchors: [number, [number, number]][] = DEFAULT_ANCHORS,
  ) {
    this.targetId = targetId
    this.anchors = anchors
  }

  solvePartOne(input: string): Result<string, any> {
    return parseLightGraph(input).map((graph) => {
      const square = constructSquareGraph(graph)
      const n = square.length
      const c = Math.trunc(n / 2)
      const centerId = square[c]![c]!
      return centerId.toString()
    })
  }

  solvePartTwo(input: string): Result<string, any> {
    return parseLightGraph(input).flatMap((graph) => {
      const square = constructSquareGraph(graph)
      return locateTargetId(square, this.anchors, this.targetId).map(
        ([i, j]) => `${i},${j}`,
      )
    })
  }
}

const DEFAULT_TARGET_ID = 2026
const DEFAULT_ANCHORS = [
  [1, [47, 30]],
  [2, [29, 59]],
  [3, [56, 35]],
] satisfies [number, [number, number]][]

function parseLightGraph(input: string): Result<Map<number, number[]>, string> {
  const lineResults = input.split(LINE_ENDING).map((line, i) => {
    const [srcStr, dstLine] = line.split("-")
    if (!srcStr) {
      return Result.err(`Line ${i} had no src.`)
    }

    if (!dstLine) {
      return Result.err(`Line ${i} had no dsts.`)
    }

    return Result.try(() => parseInt(srcStr, 10))
      .mapError((e) => `${srcStr} (line ${i}) could not be parsed: ${e}`)
      .flatMap((src) => {
        return Result.try(() => {
          const dsts = dstLine.split(",").map((part) => parseInt(part, 10))
          return [src, dsts] as const
        }).mapError((e) => `${dstLine} (line ${i}) could not be parsed: ${e}`)
      })
  })

  return Result.sum(lineResults).map((lineParses) => {
    const graph = new Map<number, number[]>()
    for (const [src, dsts] of lineParses) {
      const existingDsts = graph.getOrInsertComputed(src, () => [])
      for (const dst of dsts) {
        if (!existingDsts.includes(dst)) {
          existingDsts.push(dst)
        }
      }
      graph.set(src, existingDsts)

      for (const dst of dsts) {
        const existingSrcs = graph.getOrInsertComputed(dst, () => [])
        if (!existingSrcs.includes(src)) {
          existingSrcs.push(src)
        }
        graph.set(dst, existingSrcs)
      }
    }
    return graph
  })
}

function constructSquareGraph(listOfLists: Map<number, number[]>): number[][] {
  const n = Math.trunc(Math.sqrt(listOfLists.size))
  const square: number[][] = Array.from({ length: n }, () => Array(n).fill(NaN))
  const usedIds = new Set<number>()
  const offsets = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ] as const
  for (let start = 0; start < Math.trunc(n / 2); start += 1) {
    const listOfSets = new Map<number, Set<number>>(
      listOfLists
        .entries()
        .filter(([src]) => !usedIds.has(src))
        .map(([src, dsts]) => {
          const set = new Set(dsts).difference(usedIds)
          return [src, set]
        }),
    )

    let i = start,
      j = start

    let corners: number[]
    if (start === 0) {
      corners = listOfSets
        .keys()
        .filter((id) => listOfSets.get(id)?.size == 2)
        .toArray()
    } else {
      const cornerCoordinates = [
        [
          [start, start - 1],
          [start - 1, start],
        ],
        [
          [start - 1, n - 1 - start],
          [start, n - 1 - start + 1],
        ],
        [
          [n - 1 - start, n - 1 - start + 1],
          [n - 1 - start + 1, n - 1 - start],
        ],
        [
          [n - 1 - start + 1, start],
          [n - 1 - start, start - 1],
        ],
      ] as const

      corners = cornerCoordinates.map(([[i1, j1], [i2, j2]]) => {
        return new Set(listOfLists.get(square[i1]![j1]!))
          .intersection(new Set(listOfLists.get(square[i2]![j2]!)))
          .difference(usedIds)
          .values()
          .take(1)
          .toArray()[0]!
      })
    }

    let previousCorner = NaN
    let a = corners[0]!
    for (let k = 0; k < corners.length; k += 1) {
      const otherCorners = corners.filter(
        (corner) => !(corner === previousCorner || corner === a),
      )

      const solution = getPathFromAToOtherCorner(a, otherCorners, listOfSets)

      const [iOffset, jOffset] = offsets[k]!
      for (const id of solution.path[Symbol.iterator]().take(
        solution.path.length - 1,
      )) {
        square[i]![j] = id
        usedIds.add(id)
        // eslint-disable-next-line no-unused-expressions
        ;((i += iOffset), (j += jOffset))
      }

      previousCorner = a
      a = solution.state
    }
  }

  const remainingValue = new Set(listOfLists.keys())
    .difference(usedIds)
    .values()
    .take(1)
    .toArray()[0]!

  const centerCoordinate = Math.trunc(n / 2)
  square[centerCoordinate]![centerCoordinate] = remainingValue
  return square
}

function getPathFromAToOtherCorner(
  a: number,
  corners: number[],
  listOfSets: Map<number, Set<number>>,
): SearchStateAndPath<number> {
  const queue = new Dequeue<SearchStateAndPath<number>>()
  const initialState = a
  const stateToString = (id: number): string => id.toString()
  const isGoal = (id: number): boolean => corners.includes(id)
  const nextStates = (id: number): number[] =>
    listOfSets.get(id)?.values().toArray() ?? []
  const solutionOpt = basicGraphSearch({
    queue,
    initialState,
    isGoal,
    nextStates,
    stateToString,
  })
  return solutionOpt.unwrapOrElse(() => ({ state: NaN, path: [] }))
}

function locateTargetId(
  squareGraph: number[][],
  anchors: [number, [number, number]][],
  targetId: number,
): Result<[number, number], string> {
  return alignSquareToAnchors(squareGraph, anchors).map((alignedSquare) => {
    const idToCoordinates = mapIdsToCoordinates(alignedSquare)
    const [iOffset, jOffset] = findOffset(alignedSquare, anchors)
    const [iTarget, jTarget] = idToCoordinates.get(targetId) ?? [NaN, NaN]
    return [iTarget + iOffset, jTarget + jOffset]
  })
}

function alignSquareToAnchors(
  square: number[][],
  anchors: [number, [number, number]][],
): Result<number[][], string> {
  let newSquare = structuredClone(square)

  for (const _ of range({ stop: 3 })) {
    if (isAligned(newSquare, anchors)) {
      return Result.ok(newSquare)
    }

    const verticallyFlippedSquare = reflectSquareAcrossHorizontalAxis(newSquare)
    if (isAligned(verticallyFlippedSquare, anchors)) {
      return Result.ok(verticallyFlippedSquare)
    }

    const horizontallyFlippedSquare = reflectSquareAcrossVerticalAxis(newSquare)
    if (isAligned(horizontallyFlippedSquare, anchors)) {
      return Result.ok(horizontallyFlippedSquare)
    }

    newSquare = rotateCounterClockwise(newSquare)
  }

  return Result.err("Unable to find square alignment.")
}

function findOffset(
  square: number[][],
  anchors: [number, [number, number]][],
): [number, number] {
  const offsetHint = anchors.reduce(
    ([iAcc, jAcc], [, [i, j]]) => {
      return [Math.min(iAcc, i), Math.min(jAcc, j)] satisfies [number, number]
    },
    [Infinity, Infinity] satisfies [number, number],
  )

  const iAnchorId = anchors.find(([, [i]]) => i === offsetHint[0])![0]
  const jAnchorId = anchors.find(([, [, j]]) => j === offsetHint[1])![0]

  const idToCoordinates = mapIdsToCoordinates(square)

  const offset = [
    offsetHint[0] - (idToCoordinates.get(iAnchorId) ?? [0, 0])[0],
    offsetHint[1] - (idToCoordinates.get(jAnchorId) ?? [0, 0])[1],
  ] satisfies [number, number]

  return offset
}

function mapIdsToCoordinates(
  square: number[][],
): Map<number, [number, number]> {
  const map = new Map<number, [number, number]>()
  for (let i = 0; i < square.length; i += 1) {
    for (let j = 0; j < square.length; j += 1) {
      map.set(square[i]![j]!, [i, j])
    }
  }
  return map
}

function isAligned(
  square: number[][],
  anchors: [number, [number, number]][],
): boolean {
  let idToCoordinates = mapIdsToCoordinates(square)
  let offset = findOffset(square, anchors)
  return anchors.every(([id, [iActual, jActual]]) => {
    const [i, j] = idToCoordinates.get(id) ?? [NaN, NaN]
    return i + offset[0] === iActual && j + offset[1] === jActual
  })
}

function rotateCounterClockwise(square: number[][]): number[][] {
  const newSquare = structuredClone(square)
  const n = square.length
  for (let l = 0; l < Math.trunc(n / 2); l += 1) {
    for (let k = 0; k < n - 1 - l; k += 1) {
      newSquare[l]![l + k] = square[l + k]![n - 1 - l]!
      newSquare[l + k]![n - 1 - l] = square[n - 1 - l]![n - 1 - l - k]!
      newSquare[n - 1 - l]![n - 1 - l - k] = square[n - 1 - l - k]![l]!
      newSquare[n - 1 - l - k]![l] = square[l]![l + k]!
    }
  }
  return newSquare
}

function reflectSquareAcrossVerticalAxis(square: number[][]): number[][] {
  const newSquare = structuredClone(square)
  const n = square.length
  for (let i = 0; i < square.length; i += 1) {
    for (let j = 0; j < square.length / 2; j += 1) {
      newSquare[i]![j] = square[i]![n - 1 - j]!
      newSquare[i]![n - 1 - j] = square[i]![j]!
    }
  }
  return newSquare
}

function reflectSquareAcrossHorizontalAxis(square: number[][]): number[][] {
  const newSquare = structuredClone(square)
  const n = square.length
  for (let i = 0; i < square.length / 2; i += 1) {
    for (let j = 0; j < square.length; j += 1) {
      newSquare[i]![j] = square[n - 1 - i]![j]!
      newSquare[n - 1 - i]![j] = square[i]![j]!
    }
  }
  return newSquare
}
