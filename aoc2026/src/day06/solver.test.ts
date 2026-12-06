import { describe, expect, it } from "vitest"
import { Solver } from "./solver"
import { stripMargin } from "../string"

describe("Solver", () => {
  const sampleGraph = `7-8
                      |6-9,8
                      |1-4,6
                      |5-7,6,2
                      |9-2,4
                      |3-1
                      |8-3`

  const myTestCase = `0-1,15
                     |1-16,2
                     |2-17,3
                     |3-18,4
                     |4-5
                     |5-18,6
                     |6-19,7
                     |7-6,20,8
                     |8-7,9
                     |9-20,10
                     |10-21,11
                     |11-22,12
                     |12-11,13
                     |13-22,14
                     |14-23,15
                     |15-16,0
                     |16-17,23
                     |17-18,24
                     |18-5,19
                     |19-20,24
                     |20-9,21
                     |21-24,22
                     |22-21,23
                     |23-16,24
                     |24-17,21`

  it("solvePartOne solves the 3x3 test case", () => {
    const s = new Solver()
    expect(s.solvePartOne(stripMargin(sampleGraph)).unwrap()).toEqual("6")
  })

  it("solvePartOne solves my 5x5 test case", () => {
    const s = new Solver()
    expect(s.solvePartOne(stripMargin(myTestCase)).unwrap()).toEqual("24")
  })

  it("solvePartTwo solves the 3x3 test case", () => {
    const targetId = 7
    const anchorPoints = [
      [1, [11, 20]],
      [2, [10, 22]],
      [3, [12, 20]],
    ] satisfies [number, [number, number]][]
    const s = new Solver(targetId, anchorPoints)
    expect(s.solvePartTwo(stripMargin(sampleGraph)).unwrap()).toEqual("12,22")
  })

  // it("solvePartOne solves my 5x5 test case", () => {
  //   const s = new Solver()
  //   expect(s.solvePartOne(stripMargin(myTestCase)).unwrap()).toEqual("24")
  // })
})
