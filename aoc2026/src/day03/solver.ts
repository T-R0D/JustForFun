import { Result } from "../monad"
import { LINE_ENDING } from "../string"

export class Solver {
  solvePartOne(input: string): Result<string, any> {
    return parseMap(input).map((cellMap) => {
      const nSquares = countGridAlignedSquaresWithTreeCorners(cellMap)
      return nSquares.toString()
    })
  }

  solvePartTwo(input: string): Result<string, any> {
    return parseMap(input).map((cellMap) => {
      const nSquares = countSquaresWithTreeCorners(cellMap)
      return nSquares.toString()
    })
  }
}

type CellStatus = "#" | "."

const TREE = "#" as const satisfies CellStatus

const EMPTY = "." as const satisfies CellStatus

function parseMap(input: string): Result<CellStatus[][], string> {
  const intermediateResults = input.split(LINE_ENDING).map((line, i) => {
    const cellResults = line.split("").map((cell, j) => {
      if (cell !== TREE && cell !== EMPTY) {
        return Result.err(`'${cell} (at ${i}, ${j}) is not a valid symbol`)
      }
      return Result.ok(cell)
    })
    return Result.sum(cellResults)
  })
  return Result.sum(intermediateResults)
}

function countGridAlignedSquaresWithTreeCorners(
  cellMap: CellStatus[][],
): number {
  const m = cellMap.length
  const n = cellMap[0]?.length ?? 0

  let nSquares = 0
  for (let squareSize = Math.min(m, n) - 1; squareSize > 0; squareSize -= 1) {
    for (let i = 0; i + squareSize < m; i += 1) {
      for (let j = 0; j + squareSize < n; j += 1) {
        if (
          [
            cellMap[i]?.[j],
            cellMap[i + squareSize]?.[j],
            cellMap[i]?.[j + squareSize],
            cellMap[i + squareSize]?.[j + squareSize],
          ].every((cell) => cell === TREE)
        ) {
          nSquares += 1
        }
      }
    }
  }
  return nSquares
}

function countSquaresWithTreeCorners(cellMap: CellStatus[][]): number {
  const m = cellMap.length
  const n = cellMap[0]?.length ?? 0
  const sizeLimit = Math.min(m, n)

  let nSquares = 0
  for (let squareSize = sizeLimit - 1; squareSize > 0; squareSize -= 1) {
    for (let i = 0; i + squareSize < m; i += 1) {
      for (let j = 0; j + squareSize < n; j += 1) {
        for (
          let torsionOffset = 0;
          i + squareSize + torsionOffset < sizeLimit && j - torsionOffset >= 0;
          torsionOffset += 1
        ) {
          const corners = [
            [i, j],
            [i + torsionOffset, j + squareSize],
            [i + squareSize + torsionOffset, j + squareSize - torsionOffset],
            [i + squareSize, j - torsionOffset],
          ]

          const cornersAreTrees = corners.every(([i, j]) => {
            if (
              i === undefined ||
              j === undefined ||
              i < 0 ||
              m <= i ||
              j < 0 ||
              n <= j
            ) {
              return false
            }
            return cellMap[i]?.[j] === TREE
          })

          if (cornersAreTrees) {
            nSquares += 1
          }
        }
      }
    }
  }
  return nSquares
}
