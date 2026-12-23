// swift encode.swift <frames folder> <sound.wav> <out.mp4> <fps>   Joins numbered JPEG frames and a WAV into an H.264/AAC file.
import AVFoundation
import AppKit
let a=CommandLine.arguments,dir=a[1],fps=Int32(a[4])!,out=URL(fileURLWithPath:a[3])
let names=try FileManager.default.contentsOfDirectory(atPath:dir).filter{$0.hasSuffix(".jpg")}.sorted()
func image(_ n:String)->CGImage{let s=CGImageSourceCreateWithURL(URL(fileURLWithPath:dir+"/"+n) as CFURL,nil)!;return CGImageSourceCreateImageAtIndex(s,0,nil)!}
let first=image(names[0]),w=first.width,h=first.height
try? FileManager.default.removeItem(at:out)
let writer=try AVAssetWriter(outputURL:out,fileType:.mp4);writer.shouldOptimizeForNetworkUse=true
let video=AVAssetWriterInput(mediaType:.video,outputSettings:[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:w,AVVideoHeightKey:h,AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:Int(a.count>5 ? a[5]:"7000000")!,AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel]])
let feed=AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:video,sourcePixelBufferAttributes:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:w,kCVPixelBufferHeightKey as String:h])
let audio=AVAssetWriterInput(mediaType:.audio,outputSettings:[AVFormatIDKey:kAudioFormatMPEG4AAC,AVSampleRateKey:48000,AVNumberOfChannelsKey:2,AVEncoderBitRateKey:160000])
writer.add(video);writer.add(audio)
let asset=AVURLAsset(url:URL(fileURLWithPath:a[2])),reader=try AVAssetReader(asset:asset)
let pcm=AVAssetReaderTrackOutput(track:asset.tracks(withMediaType:.audio)[0],outputSettings:[AVFormatIDKey:kAudioFormatLinearPCM,AVLinearPCMBitDepthKey:16,AVLinearPCMIsFloatKey:false,AVLinearPCMIsBigEndianKey:false,AVLinearPCMIsNonInterleaved:false])
reader.add(pcm);reader.startReading();writer.startWriting();writer.startSession(atSourceTime:.zero)
let group=DispatchGroup();group.enter();group.enter()
var i=0
video.requestMediaDataWhenReady(on:DispatchQueue(label:"v")){while video.isReadyForMoreMediaData{
 if i>=names.count{video.markAsFinished();group.leave();return}
 autoreleasepool{var b:CVPixelBuffer?;CVPixelBufferPoolCreatePixelBuffer(nil,feed.pixelBufferPool!,&b);CVPixelBufferLockBaseAddress(b!,[])
  let c=CGContext(data:CVPixelBufferGetBaseAddress(b!),width:w,height:h,bitsPerComponent:8,bytesPerRow:CVPixelBufferGetBytesPerRow(b!),space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.noneSkipFirst.rawValue|CGBitmapInfo.byteOrder32Little.rawValue)!
  c.draw(image(names[i]),in:CGRect(x:0,y:0,width:w,height:h));CVPixelBufferUnlockBaseAddress(b!,[]);feed.append(b!,withPresentationTime:CMTime(value:Int64(i),timescale:fps));i+=1}}}
audio.requestMediaDataWhenReady(on:DispatchQueue(label:"a")){while audio.isReadyForMoreMediaData{if let s=pcm.copyNextSampleBuffer(){audio.append(s)}else{audio.markAsFinished();group.leave();return}}}
group.wait();let done=DispatchSemaphore(value:0);writer.finishWriting{done.signal()};done.wait()
print(writer.status == .completed ? "OK \(names.count) frames \(w)x\(h)":"FAILED \(String(describing:writer.error))")
