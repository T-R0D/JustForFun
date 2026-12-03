import { describe, expect, it } from "vitest"
import { Solver } from "./solver"

describe("Solver", () => {
  const partOneTestCases: { map: string; expected: string }[] = [
    {
      map: `#...#
.....
.....
.....
#...#`,
      expected: "1",
    },
    {
      map: `.#..#
.....
.....
.#..#
.....`,
      expected: "1",
    },
    {
      map: `.....
.....
.##..
.##..
.....`,
      expected: "1",
    },
    {
      map: `#.###
.##.#
##.##
.#.#.
.##.#`,
      expected: "1",
    },
    {
      map: `#..#
.##.
.##.
#..#`,
      expected: "2",
    },
    {
      map: `#...#
.....
..#.#
.....
#.#.#`,
      expected: "2",
    },
    {
      map: `#...#..
.......
..#...#
.......
#...#..
.......
..#...#`,
      expected: "2",
    },
    {
      map: `.##..
.##.#
.....
#.##.
..##.`,
      expected: "2",
    },
    {
      map: `#.#.#
.....
#.#.#
.....
#.#.#`,
      expected: "5",
    },
    {
      map: `#####
#####
#####
#####
#####`,
      expected: "30",
    },
  ]

  for (const { map, expected } of partOneTestCases) {
    it(`partOne finds ${expected} squares in \n${map}`, () => {
      const s = new Solver()
      expect(s.solvePartOne(map).unwrap()).toEqual(expected)
    })
  }

  const partTwoTestCases: { map: string; expected: string }[] = [
    {
      map: `#...#
.....
.....
.....
#...#`,
      expected: "1",
    },
    {
      map: `.#...
....#
.....
#....
...#.`,
      expected: "1",
    },
    {
      map: `..#..
.....
#...#
.....
..#..`,
      expected: "1",
    },
    {
      map: `....#..
.......
#......
.......
......#
.......
..#....`,
      expected: "1",
    },
    {
      map: `#..#..#
.......
.......
#..#..#
.......
.......
#..#..#`,
      expected: "6",
    },
    {
      map: `..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`,
      expected: "6",
    },
    {
      map: `#.###
.##.#
##.##
.#.#.
.##.#`,
      expected: "5",
    },
    {
      map: `#######
#######
#######
#######
#######
#######
#######`,
      expected: "196",
    },
  ]

  for (const { map, expected } of partTwoTestCases) {
    it(`partTwo finds ${expected} squares in \n${map}`, () => {
      const s = new Solver()
      expect(s.solvePartTwo(map).unwrap()).toEqual(expected)
    })
  }
})
