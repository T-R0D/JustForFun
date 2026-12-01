import { describe, expect, it } from "vitest"
import { Solver } from "./solver"

const input = `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`

describe("Solver", () => {
  it("solvePartOne", () => {
    const s = new Solver()
    expect(s.solvePartOne(input).unwrap()).toEqual("186276")
  })

  it("solvePartTwo", () => {
    const s = new Solver()
    expect(s.solvePartTwo(input).unwrap()).toEqual("193050")
  })
})
