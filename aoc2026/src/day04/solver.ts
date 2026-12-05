import { sum } from "../itertools"
import { Result } from "../monad"
import { LINE_ENDING } from "../string"
import { range } from "../utils"

export class Solver {
  solvePartOne(input: string): Result<string, any> {
    return parseBarcodeLines(input).map((lines) => {
      const totalInstructionsRequired = sum(
        lines.map(findMinimumInstructionsToPrintBarcode),
      )
      return totalInstructionsRequired.toString()
    })
  }

  solvePartTwo(input: string): Result<string, any> {
    return parseBarcodeLines(input).map((lines) => {
      const rejoinedBarcode = lines.reduce((acc, line) => {
        return acc.concat(line)
      }, [])
      const instructionsRequired =
        findMinimumInstructionsToPrintBarcode(rejoinedBarcode)
      return instructionsRequired.toString()
    })
  }
}

const BARCODE_COLORS = ["r", "o", "y", "g", "b", "v"] as const

type BarcodeColor = (typeof BARCODE_COLORS)[number]

const UNKNOWN_COLOR = "?" as const

type BarcodeSymbol = BarcodeColor | typeof UNKNOWN_COLOR

function parseBarcodeLines(input: string): Result<BarcodeSymbol[][], string> {
  const lineResults = input.split(LINE_ENDING).map((line) => {
    const symbols = line.split("")
    if (
      !symbols.every((symbol) => {
        return (
          symbol === UNKNOWN_COLOR ||
          BARCODE_COLORS.includes(symbol as BarcodeColor)
        )
      })
    ) {
      return Result.err(`'${symbols}' was not a valid barcode`)
    }

    return Result.ok(symbols as BarcodeSymbol[])
  })

  return Result.sum(lineResults)
}

function findMinimumInstructionsToPrintBarcode(line: BarcodeSymbol[]): number {
  const instructions = findCoveringInstructionSet(line)
  return instructions.length
}

function findCoveringInstructionSet(line: BarcodeSymbol[]): BarcodeSymbol[] {
  chunkSearch: for (const chunkSize of range({
    start: 1,
    stop: line.length + 1,
  })) {
    const candidate: BarcodeSymbol[] = Array(chunkSize).fill("?")
    for (const j of range({ stop: line.length, step: chunkSize })) {
      scan: for (let i = 0; i < chunkSize && j + i < line.length; i += 1) {
        const [a, b] = [candidate[i]!, line[j + i]!]
        if (a === b) {
          continue scan
        }

        if (a !== "?" && b !== "?") {
          continue chunkSearch
        }

        if (a === "?" && b !== "?") {
          candidate[i] = b
        }
      }
    }
    return candidate
  }

  return structuredClone(line)
}
