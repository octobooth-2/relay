// usage: swift verify.swift <video.mp4> [contactSheet.png]
// Prints duration, track size, fps, codec, decoded frame count, and optionally writes a contact sheet.
import AVFoundation
import AppKit

let args = CommandLine.arguments
guard args.count >= 2 else { print("usage: verify.swift <video> [sheet.png]"); exit(1) }
let asset = AVURLAsset(url: URL(fileURLWithPath: args[1]))
let sem = DispatchSemaphore(value: 0)

Task {
    do {
        let dur = try await asset.load(.duration)
        let tracks = try await asset.loadTracks(withMediaType: .video)
        let audio = try await asset.loadTracks(withMediaType: .audio)
        let tr = tracks[0]
        let size = try await tr.load(.naturalSize)
        let fps = try await tr.load(.nominalFrameRate)
        let descs = try await tr.load(.formatDescriptions)
        let codec = descs.first.map { CMFormatDescriptionGetMediaSubType($0) } ?? 0
        let cc = String(format: "%c%c%c%c", (codec >> 24) & 255, (codec >> 16) & 255, (codec >> 8) & 255, codec & 255)
        print("duration=\(CMTimeGetSeconds(dur)) s  size=\(Int(size.width))x\(Int(size.height))  fps=\(fps)  codec=\(cc)  audioTracks=\(audio.count)  playable=\(try await asset.load(.isPlayable))")

        let reader = try AVAssetReader(asset: asset)
        let out = AVAssetReaderTrackOutput(track: tr, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
        reader.add(out)
        reader.startReading()
        var n = 0
        var first = 0.0, last = 0.0
        while let s = out.copyNextSampleBuffer() {
            let pts = CMTimeGetSeconds(CMSampleBufferGetPresentationTimeStamp(s))
            if n == 0 { first = pts }
            last = pts
            n += 1
        }
        print("decodedFrames=\(n) firstPTS=\(first) lastPTS=\(last) status=\(reader.status.rawValue)")

        if args.count >= 3 {
            let gen = AVAssetImageGenerator(asset: asset)
            gen.appliesPreferredTrackTransform = true
            gen.requestedTimeToleranceBefore = .zero
            gen.requestedTimeToleranceAfter = .zero
            let times: [Double] = stride(from: 1.0, through: 29.0, by: 2.0).map { $0 } // 15 frames
            let cols = 3, rows = 5, tw = 640, th = 360, gap = 8
            let W = cols * tw + (cols + 1) * gap, H = rows * (th + 22) + (rows + 1) * gap
            let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: W, pixelsHigh: H, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
            NSGraphicsContext.saveGraphicsState()
            NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
            NSColor(white: 0.07, alpha: 1).setFill()
            NSRect(x: 0, y: 0, width: W, height: H).fill()
            for (k, t) in times.enumerated() {
                let r = k / cols, c = k % cols
                let x = gap + c * (tw + gap)
                let yTop = gap + r * (th + 22 + gap)
                let y = H - yTop - th
                let img = try gen.copyCGImage(at: CMTime(seconds: t, preferredTimescale: 600), actualTime: nil)
                NSImage(cgImage: img, size: NSSize(width: tw, height: th)).draw(in: NSRect(x: x, y: y, width: tw, height: th))
                let label = "t = \(Int(t)) s" as NSString
                label.draw(at: NSPoint(x: x + 2, y: y - 19), withAttributes: [.foregroundColor: NSColor.white, .font: NSFont.monospacedSystemFont(ofSize: 14, weight: .medium)])
            }
            NSGraphicsContext.restoreGraphicsState()
            try rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: args[2]))
            print("wrote contact sheet \(args[2])")
        }
    } catch { print("ERROR: \(error)") }
    sem.signal()
}
sem.wait()
