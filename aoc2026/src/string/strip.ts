import { LINE_ENDING } from "./constants"

export function stripMargin(s: string, marginMarker: string = "|"): string {
  return s
    .split(LINE_ENDING)
    .map((line) => {
      return line.trimStart().replace(marginMarker, "")
    })
    .join("\n")
}
