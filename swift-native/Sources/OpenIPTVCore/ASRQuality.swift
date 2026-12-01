import Foundation
// Direct port of Rust src-tauri/src/asr_quality.rs @ bc3ff4ab.
// Awaiting integration into the live-ASR pipeline.
public enum ASRQuality {
    public static func knownGhienMiGoOutro(_ text:String) -> Bool {
        let lower = text.lowercased()
        let known = ["ghiền mì gõ","nghiền mì gõ","ghien mi go","nghien mi go","chiến mì gõ","chien mi go"]
        let calls = ["subscribe","subcribe","đăng ký kênh","dang ky kenh"]
        return calls.contains(where:{lower.contains($0)}) && known.contains(where:{lower.contains($0)})
    }
}
