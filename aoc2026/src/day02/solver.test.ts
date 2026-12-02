import { describe, expect, it } from "vitest"
import { Solver } from "./solver"

describe("Solver", () => {
  const part1TestCases: { program: string; expected: string }[] = [
    { program: "roygbv", expected: "11" },
    { program: "vbgyor", expected: "30" },
    { program: "vvvvvv", expected: "35" },
  ]

  part1TestCases.forEach(({ program, expected }) => {
    it(`solvePartOne with a program of "${program}" results in ${expected} distance traveled`, () => {
      const s = new Solver()
      expect(s.solvePartOne(program).unwrap()).toEqual(expected)
    })
  })

  const part2TestCases: { program: string; expected: string }[] = [
    { program: "rybryb", expected: "32" },
    { program: "rvvvbg", expected: "33" },
    { program: "groovyyoyo", expected: "55" },
    { program: "roygbvroygbvroygbv", expected: "103" },
  ]

  part2TestCases.forEach(({ program, expected }) => {
    it(`solvePartTwo with a program of "${program}" results in ${expected} maximum distance`, () => {
      const s = new Solver()
      expect(s.solvePartTwo(program).unwrap()).toEqual(expected)
    })
  })
})
