//! Narrow filter for a documented Vietnamese Whisper silence hallucination.
//! We avoid filtering generic subscribe/outro sentences (which can be real).
pub fn known_ghien_mi_go_outro(text:&str)->bool {
 let lower=text.to_lowercase();
 let known=["ghiền mì gõ","nghiền mì gõ","ghien mi go","nghien mi go","chiến mì gõ","chien mi go"];
 let call=lower.contains("subscribe")||lower.contains("subcribe")||lower.contains("đăng ký kênh")||lower.contains("dang ky kenh");
 call && known.iter().any(|phrase|lower.contains(phrase))
}
#[cfg(test)]
mod tests {
 use super::*;
 #[test]
 fn removes_only_the_documented_youtube_outro(){
  assert!(known_ghien_mi_go_outro("Hãy subscribe cho kênh Ghiền Mì Gõ để không bỏ lỡ những video hấp dẫn"));
  assert!(known_ghien_mi_go_outro("hãy subscribe cho kênh nghiền mì gõ"));
  assert!(known_ghien_mi_go_outro("Hãy subcribe cho kênh nghiền mì gõ"));
  assert!(!known_ghien_mi_go_outro("Thời sự: Chủ tịch nước tiếp đoàn đại biểu quốc tế."));
  assert!(!known_ghien_mi_go_outro("Hãy đăng ký kênh thông tin chính thức của đài."));
  assert!(!known_ghien_mi_go_outro("Phóng sự giới thiệu nghệ sĩ Ghiền Mì Gõ."));
 }
}
