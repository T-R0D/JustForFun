import { describe, expect, it } from "vitest"
import { Solver } from "./solver"
import { stripMargin } from "../string"

describe("Solver", () => {
  const firstExample = `rgbrgbrgbr
                       |?rv
                       |o??v???y
                       |??bg?v??
                       |??b?????
                       |???`

  const partOneTestCases: { input: string; expected: number }[] = [
    { input: "o??v???y", expected: 5 },
    { input: "??bg?v??", expected: 4 },
    { input: "??b?????", expected: 1 },
    { input: "???", expected: 1 },
    { input: stripMargin(firstExample), expected: 16 },
  ]

  for (const { input, expected } of partOneTestCases) {
    it(`partOne: barcodes '${input}' require ${expected} instructions`, () => {
      const s = new Solver()
      expect(s.solvePartOne(input).unwrap()).toEqual(expected.toString())
    })
  }

  const secondExample = `rro??
                      |?g
                      |?g???
                      |??r?????
                      |??g?
                      |??
                      |yy?v?o
                      |???v
                      |b?g??
                      |?y??v?or
                      |????r?o
                      |??
                      |?????
                      |?r??v?r`

  it(`partTwo joins the barcodes lines and finds that 16 instructions are required to cover \n${stripMargin(secondExample)}`, () => {
    const s = new Solver()
    expect(s.solvePartTwo(stripMargin(secondExample)).unwrap()).toEqual("16")
  })
})
