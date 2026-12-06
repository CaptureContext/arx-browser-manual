// Measures SF Symbols and writes their sizes to sizes.json, beside this file:
//   swift scripts/arx-symbols/measure.swift sidebar.left arrow.left …
//   swift scripts/arx-symbols/measure.swift          (every name in symbols.json without a size)
//
// A size is the drawing's width and height in em at regular weight, so the manual can give
// a look-alike drawing the room the real symbol takes. Nothing of the symbol is copied.
// `--png <folder>` also saves each symbol as a picture, to compare a drawing with by eye;
// keep those out of the repository.
import AppKit

let folder = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
let sizesURL = folder.appending(path: "sizes.json")
var arguments = Array(CommandLine.arguments.dropFirst())
var pictures: URL?
if let flag = arguments.firstIndex(of: "--png"), flag + 1 < arguments.count {
	pictures = URL(fileURLWithPath: arguments[flag + 1])
	arguments.removeSubrange(flag...(flag + 1))
}

var sizes = (try? JSONDecoder().decode([String: [Double]].self, from: Data(contentsOf: sizesURL))) ?? [:]
if arguments.isEmpty {
	let symbols = try JSONSerialization.jsonObject(with: Data(contentsOf: folder.appending(path: "symbols.json"))) as? [String: [String: Any]] ?? [:]
	arguments = symbols.filter { sizes[$0.key] == nil && $0.value["size"] == nil }.keys.sorted()
}

let pointSize: CGFloat = 100
let canvas = 280
for name in arguments {
	guard
		let symbol = NSImage(systemSymbolName: name, accessibilityDescription: nil)?
			.withSymbolConfiguration(.init(pointSize: pointSize, weight: .regular, scale: .medium)),
		let bitmap = NSBitmapImageRep(
			bitmapDataPlanes: nil, pixelsWide: canvas, pixelsHigh: canvas, bitsPerSample: 8, samplesPerPixel: 4,
			hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0
		)
	else {
		FileHandle.standardError.write(Data("\(name): no such symbol\n".utf8))
		continue
	}
	NSGraphicsContext.saveGraphicsState()
	NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)
	let origin = NSPoint(x: (CGFloat(canvas) - symbol.size.width) / 2, y: (CGFloat(canvas) - symbol.size.height) / 2)
	symbol.draw(in: NSRect(origin: origin, size: symbol.size))
	NSGraphicsContext.restoreGraphicsState()

	var minX = canvas, minY = canvas, maxX = -1, maxY = -1
	for y in 0..<canvas {
		for x in 0..<canvas where (bitmap.colorAt(x: x, y: y)?.alphaComponent ?? 0) > 0.5 {
			minX = min(minX, x); maxX = max(maxX, x)
			minY = min(minY, y); maxY = max(maxY, y)
		}
	}
	guard maxX >= minX else { continue }
	sizes[name] = [Double(maxX - minX + 1) / pointSize, Double(maxY - minY + 1) / pointSize]
	if let pictures, let data = bitmap.representation(using: .png, properties: [:]) {
		try data.write(to: pictures.appending(path: "\(name).png"))
	}
}

let lines = sizes.keys.sorted().map { "  \"\($0)\": [\(sizes[$0]![0]), \(sizes[$0]![1])]" }
try Data("{\n\(lines.joined(separator: ",\n"))\n}\n".utf8).write(to: sizesURL)
print("\(arguments.count) measured, \(sizes.count) sizes in sizes.json")
