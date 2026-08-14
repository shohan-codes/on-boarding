import { describe, expect, it } from "vitest"

import { parseCsv } from "./csv.js"

describe("parseCsv", () => {
  it("handles quoted delimiters, escaped quotes, and CRLF rows", () => {
    expect(parseCsv('name,description\r\n"Widget, XL","Say ""hello"""\r\n')).toEqual([
      ["name", "description"],
      ["Widget, XL", 'Say "hello"'],
    ])
  })
})
