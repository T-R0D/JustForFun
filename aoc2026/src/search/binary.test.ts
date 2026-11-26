import { describe, expect, it } from "vitest"
import { range } from "../utils"
import { binarySearch } from "./binary"

describe("binarySearch", () => {
  const newCompare =
    (target: number) =>
    (x: number): number =>
      x - target

  it("does not find the target when it isn't present", () => {
    const target = 99
    const compare = newCompare(target)
    const xs = range({ stop: 5 }).toArray()
    const result = binarySearch(xs, compare)
    expect(result.isNone()).toEqual(true)
  })

  it("finds the target when it is in the middle", () => {
    const target = 2
    const compare = newCompare(target)
    const xs = range({ stop: 5 }).toArray()
    const result = binarySearch(xs, compare)
    expect(result.unwrap()).toEqual(target)
  })

  it("finds the target when it is left of middle", () => {
    const target = 1
    const compare = newCompare(target)
    const xs = range({ stop: 5 }).toArray()
    const result = binarySearch(xs, compare)
    expect(result.unwrap()).toEqual(target)
  })

  it("finds the target when it is right of middle", () => {
    const target = 3
    const compare = newCompare(target)
    const xs = range({ stop: 5 }).toArray()
    const result = binarySearch(xs, compare)
    expect(result.unwrap()).toEqual(target)
  })

  it("finds the target when it is at the start", () => {
    const target = 0
    const compare = newCompare(target)
    const xs = range({ stop: 5 }).toArray()
    const result = binarySearch(xs, compare)
    expect(result.unwrap()).toEqual(target)
  })

  it("finds the target when it is at the end", () => {
    const target = 4
    const compare = newCompare(target)
    const xs = range({ stop: 5 }).toArray()
    const result = binarySearch(xs, compare)
    expect(result.unwrap()).toEqual(target)
  })

  it("finds the target in an even length array", () => {
    const target = 7
    const compare = newCompare(target)
    const xs = range({ stop: 10 }).toArray()
    const result = binarySearch(xs, compare)
    expect(result.unwrap()).toEqual(target)
  })
})
