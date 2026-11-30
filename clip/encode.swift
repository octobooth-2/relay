// Encodes numbered JPEG/PNG frames (f_0000.jpg ...) into a silent H.264 MP4 using AVFoundation.
// Usage: swift encode.swift <framesDir> <out.mp4> <frameCount> [fps=30] [ext=jpg]
import AVFoundation
import CoreGraphics
import CoreVideo
import ImageIO
import Foundation

let args = CommandLine.arguments
guard args.count >= 4 else {
    FileHandle.standardError.write("usage: encode.swift <framesDir> <out.mp4> <frameCount> [fps] [ext]\n".data(using: .utf8)!)
    exit(2)
}
let dir = args[1]
let outPath = args[2]
let count = Int(args[3])!
let fps = args.count > 4 ? Int32(args[4])! : 30
let ext = args.count > 5 ? args[5] : "jpg"
let width = 1920, height = 1080

let outURL = URL(fileURLWithPath: outPath)
try? FileManager.default.removeItem(at: outURL)

let writer = try AVAssetWriter(outputURL: outURL, fileType: .mp4)
let settings: [String: Any] = [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoColorPropertiesKey: [
        AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
        AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
        AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2,
    ],
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 14_000_000,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
        AVVideoMaxKeyFrameIntervalKey: 30,
        AVVideoExpectedSourceFrameRateKey: Int(fps),
        AVVideoAllowFrameReorderingKey: false,
    ],
]
let input = AVAssetWriterInput(mediaType: .video, outputSettings: settings)
input.expectsMediaDataInRealTime = false
let adaptor = AVAssetWriterInputPixelBufferAdaptor(
    assetWriterInput: input,
    sourcePixelBufferAttributes: [
        kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
        kCVPixelBufferWidthKey as String: width,
        kCVPixelBufferHeightKey as String: height,
    ])
writer.add(input)
writer.shouldOptimizeForNetworkUse = true
guard writer.startWriting() else { print("startWriting failed: \(String(describing: writer.error))"); exit(1) }
writer.startSession(atSourceTime: .zero)

let space = CGColorSpace(name: CGColorSpace.sRGB)!

func pixelBuffer(for index: Int) -> CVPixelBuffer {
    let path = String(format: "%@/f_%04d.%@", dir, index, ext)
    guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil),
          let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else {
        print("cannot read \(path)"); exit(1)
    }
    var pb: CVPixelBuffer?
    CVPixelBufferCreate(nil, width, height, kCVPixelFormatType_32BGRA, nil, &pb)
    let buf = pb!
    CVPixelBufferLockBaseAddress(buf, [])
    let ctx = CGContext(
        data: CVPixelBufferGetBaseAddress(buf), width: width, height: height, bitsPerComponent: 8,
        bytesPerRow: CVPixelBufferGetBytesPerRow(buf), space: space,
        bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
    ctx.interpolationQuality = .high
    ctx.draw(img, in: CGRect(x: 0, y: 0, width: width, height: height))
    CVPixelBufferUnlockBaseAddress(buf, [])
    return buf
}

var i = 0
let queue = DispatchQueue(label: "encode")
let done = DispatchSemaphore(value: 0)
input.requestMediaDataWhenReady(on: queue) {
    while input.isReadyForMoreMediaData && i < count {
        let buf = pixelBuffer(for: i)
        let t = CMTime(value: CMTimeValue(i), timescale: fps)
        if !adaptor.append(buf, withPresentationTime: t) {
            print("append failed at \(i): \(String(describing: writer.error))"); exit(1)
        }
        i += 1
    }
    if i >= count {
        input.markAsFinished()
        writer.endSession(atSourceTime: CMTime(value: CMTimeValue(count), timescale: fps))
        writer.finishWriting { done.signal() }
    }
}
done.wait()
if writer.status != .completed { print("failed: \(String(describing: writer.error))"); exit(1) }
print("wrote \(outPath) frames=\(count) fps=\(fps)")
