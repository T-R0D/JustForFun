import { sum } from "../itertools"
import { Result } from "../monad"
import { range } from "../utils"

export class Solver {
  solvePartOne(input: string): Result<string, any> {
    return parseButtons(input).map((buttons) => {
      const displayNumbers = findPossibleDisplayValues(
        buttons,
        DEFAULT_BUTTON_PRESSES,
        Infinity,
      )
      const total = sum(displayNumbers)
      return total.toString()
    })
  }

  solvePartTwo(input: string): Result<string, any> {
    return parseButtons(input).map((buttons) => {
      const displayNumbers = findPossibleDisplayValues(
        buttons,
        Infinity,
        MAX_DISPLAY_VALUE,
      )
      const total = sum(displayNumbers)
      return total.toString()
    })
  }
}

type Button =
  | { op: "+"; addend: number }
  | { op: "*"; multiplicand: number }
  | { op: "/"; divisor: number }
  | { op: "->"; from: number; to: number }
  | { op: "oct" }
  | { op: "bksp" }

function parseButtons(input: string): Result<Button[], any> {
  const parseResults = input.split(" ").map((repr) => {
    const contents = repr.replace("[", "").replace("]", "")

    if (contents === "oct") {
      return Result.ok({ op: "oct" as const })
    }

    if (contents === "bksp") {
      return Result.ok({ op: "bksp" as const })
    }

    if (contents.includes("*")) {
      return Result.try(() => ({
        op: "*" as const,
        multiplicand: parseInt(contents.replace("*", ""), 10),
      })).mapError((e) => `Couldn't parse ${contents} as multiply button: ${e}`)
    }

    if (contents.includes("/")) {
      return Result.try(() => ({
        op: "/" as const,
        divisor: parseInt(contents.replace("/", ""), 10),
      })).mapError((e) => `Couldn't parse ${contents} as divide button: ${e}`)
    }

    if (contents.includes("->")) {
      return Result.try(() => {
        return contents.split("->").map((part) => parseInt(part, 10))
      })
        .flatMap(([from, to]) => {
          if (from === undefined || to === undefined) {
            return Result.err(() => `from/to were not defined (${from}, ${to})`)
          }

          return Result.ok({ op: "->" as const, from, to })
        })
        .mapError((e) => `Couldn't parse ${contents} as replace button: ${e}`)
    }

    return Result.try(() => ({
      op: "+" as const,
      addend: parseInt(contents, 10),
    })).mapError((e) => `Couldn't parse ${contents} as add button: ${e}`)
  })

  return Result.sum<Button, any>(parseResults)
}

const DEFAULT_BUTTON_PRESSES = 3

const MAX_DISPLAY_VALUE = 9999

function findPossibleDisplayValues(
  buttons: Button[],
  maxPresses: number,
  maxDisplayValue: number,
): number[] {
  let seenDisplayValues = new Set<number>()
  seenDisplayValues.add(0)
  let oldSeenValues = new Set<number>()
  for (
    let press = 0;
    press < maxPresses && oldSeenValues.size < seenDisplayValues.size;
    press += 1
  ) {
    oldSeenValues = seenDisplayValues
    seenDisplayValues = new Set<number>(oldSeenValues)
    for (const value of oldSeenValues) {
      buttonScan: for (const button of buttons) {
        const nextDisplayValue = executeButtonPress(value, button)
        if (nextDisplayValue > maxDisplayValue) {
          continue buttonScan
        }
        seenDisplayValues.add(nextDisplayValue)
      }
    }
  }

  return seenDisplayValues.values().toArray()
}

function executeButtonPress(
  currentDisplayValue: number,
  button: Button,
): number {
  if (button.op === "+") {
    return add(currentDisplayValue, button.addend)
  } else if (button.op === "*") {
    return mul(currentDisplayValue, button.multiplicand)
  } else if (button.op === "/") {
    return div(currentDisplayValue, button.divisor)
  } else if (button.op === "->") {
    return replace(currentDisplayValue, button.from, button.to)
  } else if (button.op === "oct") {
    return oct(currentDisplayValue)
  } else {
    return bksp(currentDisplayValue)
  }
}

function add(displayValue: number, addend: number): number {
  return displayValue * 10 + addend
}

function mul(displayValue: number, multiplicand: number): number {
  return displayValue * multiplicand
}

function div(displayValue: number, divisor: number): number {
  return Math.trunc(displayValue / divisor)
}

function replace(displayValue: number, from: number, to: number): number {
  let digits: number[] = []
  if (displayValue === 0) {
    digits = [0]
  } else {
    let val = displayValue
    while (val > 0) {
      digits.push(val % 10)
      val = Math.trunc(val / 10)
    }
  }

  for (const i of range({ stop: digits.length })) {
    if (digits[i] === from) {
      digits[i] = to
    }
  }

  let newVal = 0
  while (digits.length > 0) {
    newVal *= 10
    newVal += digits.pop() ?? 0
  }

  return newVal
}

function oct(displayValue: number): number {
  if (displayValue < 8) {
    return displayValue
  }

  let octalDigits: number[] = []
  let val = displayValue
  while (val > 0) {
    octalDigits.push(val % 8)
    val = Math.trunc(val / 8)
  }

  let octalVal = 0
  while (octalDigits.length > 0) {
    octalVal *= 10
    octalVal += octalDigits.pop() ?? 0
  }

  return octalVal
}

function bksp(displayValue: number): number {
  return Math.trunc(displayValue / 10)
}
