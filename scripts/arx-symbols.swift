// Builds apps/manual/app/utils/arxSymbols.ts: the symbols the animated previews draw,
// named as Arx's code names them.
//   pnpm symbols        (needs a Mac: the outlines come from the system's SF Symbols)
//
// scripts/arx-symbols/symbols.json lists them:
//   - an SF Symbol's name, as in `Image(systemName:)`. Its outline is read from the system
//     at the weights Arx draws symbols in, with the size it takes at a font size.
//   - `arx.<name>`, one of Arx's own drawings, from scripts/arx-symbols/drawn/arx.<name>.svg,
//     with its `size` in em.
import AppKit

let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let folder = root.appendingPathComponent("arx-symbols")
let output = root.appendingPathComponent("../apps/manual/app/utils/arxSymbols.ts").standardized
let listed = try! JSONSerialization.jsonObject(with: Data(contentsOf: folder.appendingPathComponent("symbols.json"))) as! [String: [String: Any]]
let weights: [(String, NSFont.Weight)] = [("regular", .regular), ("medium", .medium), ("semibold", .semibold), ("bold", .bold)]

func number(_ value: CGFloat, _ places: Int) -> String {
  var text = String(format: "%.\(places)f", Double(value))
  if text.contains(".") { text = text.replacingOccurrences(of: #"\.?0+$"#, with: "", options: .regularExpression) }
  return text == "-0" ? "0" : text
}
func quoted(_ text: String) -> String {
  String(data: try! JSONSerialization.data(withJSONObject: text, options: [.fragmentsAllowed, .withoutEscapingSlashes]), encoding: .utf8)!
}

/// `--check <folder>` draws each outline beside the system's own drawing of the symbol and
/// writes the pairs that differ, to look at.
let checks: URL? = CommandLine.arguments.firstIndex(of: "--check").map { URL(fileURLWithPath: CommandLine.arguments[$0 + 1]) }
var differing: [String] = []

func bitmap(_ size: CGSize, _ draw: (CGContext) -> Void) -> NSBitmapImageRep {
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(size.width), pixelsHigh: Int(size.height), bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  let context = NSGraphicsContext(bitmapImageRep: rep)!
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = context
  draw(context.cgContext)
  NSGraphicsContext.restoreGraphicsState()
  return rep
}

func check(_ name: String, _ weight: NSFont.Weight, _ image: NSImage, _ path: CGPath, _ scale: CGFloat, _ folder: URL) {
  let size = CGSize(width: ceil(image.size.width) * 2, height: ceil(image.size.height) * 2)
  let system = bitmap(size) { _ in image.draw(in: CGRect(origin: .zero, size: size)) }
  // Where the ink is in the system's drawing, to lay the outline over it.
  var ink = CGRect.null
  for y in 0..<system.pixelsHigh { for x in 0..<system.pixelsWide where system.bitmapData![y * system.bytesPerRow + x * 4 + 3] > 127 { ink = ink.union(CGRect(x: x, y: y, width: 1, height: 1)) } }
  let box = path.boundingBoxOfPath
  let ours = bitmap(size) { context in
    // Bitmap rows run down, as the outline does.
    context.translateBy(x: 0, y: size.height)
    context.scaleBy(x: 1, y: -1)
    context.translateBy(x: ink.midX - box.width * 2 / scale / 2, y: ink.midY - box.height * 2 / scale / 2)
    context.scaleBy(x: 2 / scale, y: 2 / scale)
    context.translateBy(x: -box.minX, y: -box.minY)
    context.addPath(path)
    context.setFillColor(NSColor.black.cgColor)
    context.fillPath()
  }
  // A pixel is off when it is ink in one drawing and nothing within two pixels is in the other.
  let wide = system.pixelsWide, high = system.pixelsHigh
  func inked(_ rep: NSBitmapImageRep) -> [Bool] {
    (0..<wide * high).map { rep.bitmapData![($0 / wide) * rep.bytesPerRow + ($0 % wide) * 4 + 3] > 127 }
  }
  let theirs = inked(system), mine = inked(ours)
  func near(_ ink: [Bool], _ x: Int, _ y: Int) -> Bool {
    for dy in -2...2 { for dx in -2...2 {
      let nx = x + dx, ny = y + dy
      if nx >= 0, ny >= 0, nx < wide, ny < high, ink[ny * wide + nx] { return true }
    } }
    return false
  }
  var off = 0
  for y in 0..<high { for x in 0..<wide {
    let index = y * wide + x
    if theirs[index] != mine[index], !near(theirs[index] ? mine : theirs, x, y) { off += 1 }
  } }
  guard off > 0 else { return }
  differing.append("\(name) \(weight.rawValue): \(off) pixels")
  try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
  try? system.representation(using: .png, properties: [:])?.write(to: folder.appendingPathComponent("\(name).\(weight.rawValue).system.png"))
  try? ours.representation(using: .png, properties: [:])?.write(to: folder.appendingPathComponent("\(name).\(weight.rawValue).ours.png"))
}

/// A symbol's outline at 100 points, cropped to its ink.
///
/// A symbol is a stack of layers, and some of them erase what is under them (the arrow of
/// `arrow.up.circle.fill`, the gap between the pages of `doc.on.doc`). The outline is the
/// stack flattened as the one-color rendering draws it. AppKit has no public way to a
/// symbol's outline, so this asks the image's own glyph for it.
func outline(_ name: String, _ weight: NSFont.Weight) -> String? {
  let configuration = NSImage.SymbolConfiguration(pointSize: 100, weight: weight)
  guard
    let image = NSImage(systemSymbolName: name, accessibilityDescription: nil)?.withSymbolConfiguration(configuration),
    let rep = image.representations.first, rep.responds(to: Selector(("vectorGlyph"))),
    let glyph = rep.perform(Selector(("vectorGlyph")))?.takeUnretainedValue() as? NSObject,
    let layers = glyph.value(forKey: "monochromeLayers") as? [NSObject]
  else { return nil }

  var path: CGPath = CGMutablePath()
  for layer in layers {
    guard let value = layer.perform(Selector(("shape")))?.takeUnretainedValue() else { return nil }
    let shape = value as! CGPath
    if (layer.value(forKey: "isEraserLayer") as? Bool) == true { path = path.subtracting(shape) }
    if ((layer.value(forKey: "opacity") as? Double) ?? 1) > 0 { path = path.union(shape) }
  }
  let scale = (glyph.value(forKey: "scale") as? CGFloat) ?? 2
  let box = path.boundingBoxOfPath
  guard box.width > 0, box.height > 0 else { return nil }
  if let folder = checks { check(name, weight, image, path, scale, folder) }

  // Relative commands in whole units (a 200th of an em) keep the file small.
  var d = ""
  var current = (x: 0, y: 0)
  var start = current
  path.applyWithBlock { element in
    let points = element.pointee.points
    func place(_ index: Int) -> (x: Int, y: Int) {
      (Int((points[index].x - box.minX).rounded()), Int((points[index].y - box.minY).rounded()))
    }
    func emit(_ command: String, _ count: Int) {
      var numbers: [Int] = []
      for index in 0..<count { let point = place(index); numbers += [point.x - current.x, point.y - current.y] }
      d += command
      for (index, value) in numbers.enumerated() { d += (index > 0 && value >= 0 ? " " : "") + String(value) }
      current = place(count - 1)
    }
    switch element.pointee.type {
    case .moveToPoint: emit("m", 1); start = current
    case .addLineToPoint: emit("l", 1)
    case .addQuadCurveToPoint: emit("q", 2)
    case .addCurveToPoint: emit("c", 3)
    case .closeSubpath: d += "z"; current = start
    @unknown default: break
    }
  }
  let size = "\"w\":\(number(box.width / scale / 100, 3)),\"h\":\(number(box.height / scale / 100, 3))"
  return "{\(size),\"box\":\"0 0 \(number(box.width.rounded(), 0)) \(number(box.height.rounded(), 0))\",\"d\":\(quoted(d))}"
}

var problems: [String] = []
var lines: [String] = []
for name in listed.keys.sorted() {
  if name.hasPrefix("arx.") {
    let file = folder.appendingPathComponent("drawn/\(name).svg")
    let svg = (try? String(contentsOf: file, encoding: .utf8)) ?? ""
    let dimensions = (listed[name]?["size"] as? [NSNumber])?.map(\.doubleValue) ?? []
    guard
      let found = svg.range(of: #"viewBox="[^"]+""#, options: .regularExpression),
      dimensions.count == 2
    else { problems.append("\(name): needs scripts/arx-symbols/drawn/\(name).svg with a viewBox, and a \"size\" in symbols.json"); continue }
    let box = svg[found].dropFirst(9).dropLast()
    let size = dimensions.map { CGFloat($0) }
    let body = svg
      .replacingOccurrences(of: #"^[\s\S]*?<svg[^>]*>"#, with: "", options: .regularExpression)
      .replacingOccurrences(of: #"</svg>\s*$"#, with: "", options: .regularExpression)
      .replacingOccurrences(of: #"\s*\n\s*"#, with: "", options: .regularExpression)
    lines.append("  \(quoted(name)): {\"regular\":{\"w\":\(number(size[0], 3)),\"h\":\(number(size[1], 3)),\"box\":\(quoted(String(box))),\"body\":\(quoted(body))}},")
    continue
  }
  let shapes = weights.compactMap { weight in outline(name, weight.1).map { "\(quoted(weight.0)):\($0)" } }
  guard shapes.count == weights.count else { problems.append("\(name): macOS has no SF Symbol of this name"); continue }
  lines.append("  \(quoted(name)): {\(shapes.joined(separator: ","))},")
}

guard problems.isEmpty else {
  FileHandle.standardError.write((problems.joined(separator: "\n") + "\n").data(using: .utf8)!)
  exit(1)
}

let file = """
// Generated by scripts/arx-symbols.swift (pnpm symbols). Don't edit: change
// scripts/arx-symbols/symbols.json or a drawing in scripts/arx-symbols/drawn.
//
// The outlines are SF Symbols', Apple's, read from macOS: they are here to show Arx, a Mac
// app, as it looks, and for nothing else.

export interface ArxSymbolShape {
  /** The symbol's size in em: the room it takes at a font size. */
  w: number
  h: number
  /** The drawing's viewBox. */
  box: string
  /** An SF Symbol's outline, */
  d?: string
  /** or one of Arx's own drawings, with its fills and strokes. */
  body?: string
}

export type ArxSymbolWeight = 'regular' | 'medium' | 'semibold' | 'bold'

export const arxSymbols: Record<string, Partial<Record<ArxSymbolWeight, ArxSymbolShape>> & { regular: ArxSymbolShape }> = {
\(lines.joined(separator: "\n"))
}

"""
try! file.write(to: output, atomically: true, encoding: .utf8)
print("\(lines.count) symbols → \(output.path)")
if checks != nil { print(differing.isEmpty ? "Every outline matches the system's drawing." : differing.joined(separator: "\n")) }
