import { describe, expect, it } from "vitest"
import { stripMargin } from "./strip"

describe("stripMargin", () => {
  it("strips the margin on a multilineString", () => {
    const input = `A
                      |multiline
                      |string`
    const expected = ["A", "multiline", "string"].join("\n")
    expect(stripMargin(input)).toEqual(expected)
  })

  it("preserves the margin marker if it's not the first one", () => {
    const input = `A
                      ||multiline
                      |||string`
    const expected = ["A", "|multiline", "||string"].join("\n")
    expect(stripMargin(input)).toEqual(expected)
  })

  it("strips margin from the first line", () => {
    const input = `   |A
                      ||multiline
                      |||string`
    const expected = ["A", "|multiline", "||string"].join("\n")
    expect(stripMargin(input)).toEqual(expected)
  })
})
