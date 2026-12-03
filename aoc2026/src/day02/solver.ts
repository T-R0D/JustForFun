import { enumeratePost } from "../itertools"
import { Result } from "../monad"

export class Solver {
  solvePartOne(input: string): Result<string, any> {
    const programResult = parseProgram(input)

    return programResult.map((program) => {
      const distance = computeProgramDistance(program)
      return distance.toString()
    })
  }

  solvePartTwo(input: string): Result<string, any> {
    const programResult = parseProgram(input)

    return programResult.map((program) => {
      const distance = findMaximumDistanceOfProgram(program)
      return distance.toString()
    })
  }
}

const WAYPOINT_SEQUENCE = "roygbv" as const

type CharsOf<S extends string> = S extends `${infer First}${infer Rest}`
  ? First | CharsOf<Rest>
  : never

type WaypointColor = CharsOf<typeof WAYPOINT_SEQUENCE>

const INITIAL_WAYPOINT: WaypointColor = "r"

function parseProgram(input: string): Result<WaypointColor[], string> {
  const parseResults = input.split("").map((char) => {
    if (!WAYPOINT_SEQUENCE.includes(char)) {
      return Result.err(`${char} is not a valid waypoint color`)
    }

    return Result.ok(char as WaypointColor)
  })

  return Result.sum(parseResults)
}

function computeProgramDistance(program: WaypointColor[]): number {
  let location = INITIAL_WAYPOINT
  let distanceTraveled = 0
  const indices = new Map(
    enumeratePost(WAYPOINT_SEQUENCE.split("") as WaypointColor[]),
  )
  for (const waypoint of program) {
    const a = indices.get(location)!
    const b = indices.get(waypoint)!
    if (a < b) {
      distanceTraveled += b - a
    } else if (a === b) {
      distanceTraveled += WAYPOINT_SEQUENCE.length
    } else {
      distanceTraveled += b + WAYPOINT_SEQUENCE.length - a
    }
    location = waypoint
  }

  return distanceTraveled
}

function findMaximumDistanceOfProgram(program: WaypointColor[]): number {
  const preferences = new Map<WaypointColor, WaypointColor[]>()
  const splitSequence = WAYPOINT_SEQUENCE.split("") as WaypointColor[]
  for (const [color, index] of enumeratePost(splitSequence)) {
    const preferencesForColor: WaypointColor[] = []
    for (let i = 0; i < splitSequence.length; i += 1) {
      const preferenceIndex =
        (index + splitSequence.length - i) % splitSequence.length
      preferencesForColor.push(splitSequence[preferenceIndex]!)
    }
    preferences.set(color, preferencesForColor)
  }

  const colorsToUse = new Map<WaypointColor, number>()
  for (const color of program) {
    colorsToUse.set(color, (colorsToUse.get(color) ?? 0) + 1)
  }

  let location = INITIAL_WAYPOINT
  let distanceTraveled = 0
  const indices = new Map(
    enumeratePost(WAYPOINT_SEQUENCE.split("") as WaypointColor[]),
  )
  for (let i = 0; i < program.length; i += 1) {
    const preferenceForColor = preferences.get(location)!

    let nextAvailable = location
    for (let j = 0; j < WAYPOINT_SEQUENCE.length; j += 1) {
      const preferred = preferenceForColor[j]!
      if ((colorsToUse.get(preferred) ?? 0) > 0) {
        nextAvailable = preferred
        colorsToUse.set(nextAvailable, colorsToUse.get(preferred)! - 1)
        break
      }
    }

    const a = indices.get(location)!
    const b = indices.get(nextAvailable)!
    if (a < b) {
      distanceTraveled += b - a
    } else if (a === b) {
      distanceTraveled += WAYPOINT_SEQUENCE.length
    } else {
      distanceTraveled += b + WAYPOINT_SEQUENCE.length - a
    }
    location = nextAvailable
  }

  return distanceTraveled
}
