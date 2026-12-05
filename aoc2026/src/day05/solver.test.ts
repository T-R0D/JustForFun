import { describe, expect, it } from "vitest"
import { Solver } from "./solver"

describe("Solver", () => {
  const buttonSetInput = "[9] [*9] [/2] [1->9] [oct] [bksp]"

  it("solvePartOne finds a the sum of display values for up to 3 presses for buttons '[9] [*9] [/2] [1->9] [oct] [bksp]'", () => {
    const s = new Solver()
    expect(s.solvePartOne(buttonSetInput).unwrap()).toEqual("4268")
  })

  it("solvePartTwo finds a the sum of all possible display values for buttons '[9] [*9] [/2] [1->9] [oct] [bksp]'", () => {
    const s = new Solver()
    expect(s.solvePartTwo(buttonSetInput).unwrap()).toEqual("35332647")
  })
})
