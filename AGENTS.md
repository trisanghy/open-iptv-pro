# Open IPTV Pro — mandatory repository release policy

Applies to ALL branches and ALL future commits, generated workflows, agents, CI, releases and patch cycles.

## Equal primary desktop editions
- Rust/Tauri Desktop and Electron Desktop are equal primary product lines. Product status is independent from the release maturity of each build. Preserve existing branch names, identifiers and historical tags.
- Public documentation and websites present both editions equally with distinct source and verified artifacts. Never label an unverified Rust build Stable or invent benchmark numbers.

## The Releases page is STABLE ONLY
- GitHub Releases in `trisanghy/open-iptv-pro` are repository-wide, not branch-scoped.
- Publish a GitHub Release ONLY for a tested, official Stable version from `main` with a semantic version tag (e.g. `v4.23.76`). Existing legitimate stable versions must remain available.
 - A Stable release may contain **only verified Stable installers/assets**. Never attach experimental Rust Lab betas, Mobile debug builds, development previews, or test-only screenshots to an official Stable release. Existing historical Stable assets must not be silently rewritten.
- **Never** publish prereleases, betas, release-per-commit, screenshot-only releases, experimental test releases, or non-Stable patch releases to GitHub Releases.
- On every development branch, including `Positron`, `tizenbrew`, Rust Lab/Tauri, Slint, Electron desktop, Web Online and Mobile Capacitor, use GitHub Actions `actions/upload-artifact@v4` for EXE/DMG/WGT/APK/IPA/ZIP files, test reports, screenshots and preview packages.
- Git commit SHAs, branch histories and immutable experimental tags remain in Git; they are **not** GitHub Release objects. Never delete commits, branches, tags or legitimate Stable releases to enforce this policy.
- Keep all QA/build workflows working. Disable/remove ONLY steps/jobs that call `gh release create`, `gh release upload`, `gh release edit`, release REST publication endpoints, or `softprops/action-gh-release` on non-`main` branches.
- Do not regenerate `.github/workflows/positron-lab.yml` or other automatically rewritten workflows with an enabled `release` / `publish` job. Keep artifacts but leave GitHub Release publication disabled. Before every commit, check generated CI changes for unintended Release publication.
- The `main` workflow `.github/workflows/stable-release-policy.yml` audits and deletes non-Stable Release objects from the shared Releases page; it never deletes Git tags or source history.
- Link experimental builds to their GitHub Actions run/artifact, **not** `/releases/tag/<experimental-tag>`. Do not claim an artifact exists until the build succeeds and the artifact is verified.
- Do not force-push. Respect branch isolation; changes for a particular product/branch must not unexpectedly modify other product branches.

This policy must survive version bumps, generated workflows, bulk upgrade loops, CI refactoring, automated commits and future AI-assisted changes.

## Quy tắc bất biến chung — Research & Architecture V1 (Sang, 08/12/2026)

Áp dụng cho nghiên cứu, phát triển và tối ưu mọi sản phẩm/nhánh của Sang, trong phạm vi được giao. Chủ động tìm kiến trúc, thuật toán, engine, module, framework, ngôn ngữ và kỹ thuật mới mỗi vòng; ưu tiên tài liệu chính thức, mã nguồn upstream, release notes và benchmark độc lập. Không bị giới hạn bởi stack hiện tại: được đề xuất/thử nghiệm thay, tách, gộp engine, pipeline, renderer, UI, state, cache, dependency, build system, Rust/FFI, native hoặc hybrid nếu phù hợp. Lead engineer được tự quyết các thay đổi lớn trên nhánh thử nghiệm được phép, không cần hỏi lại từng vòng. Quyền này không mở rộng quyền của candidate agent hoặc vượt qua các hạn chế cụ thể về nhánh, dữ liệu, công cụ hay phát hành.

- Xếp ưu tiên theo điểm nghẽn thực tế, tác động kỳ vọng, độ tin cậy, rủi ro, giấy phép, bảo mật, khả năng bảo trì và chi phí; phân biệt giả thuyết với kết quả đo.
- Nếu 3 vòng hợp lệ liên tiếp không có tiến bộ đáng kể hoặc PASS mới (nếu có benchmark PASS), đổi hướng, nghiên cứu kiến trúc khác hoặc prototype A/B; không hạ ngưỡng để thoát bế tắc.
- So sánh baseline/ứng viên trong điều kiện tương đương; kiểm tra chức năng, hiệu năng, CPU/RAM/điện năng và hồi quy theo đặc thù sản phẩm. Lưu nguồn, SHA/version, chỉ số trước/sau, đánh đổi, lý do giữ/loại; không bịa kết quả, không coi PASS lịch sử là kiểm chứng hiện tại.
- Giữ tính năng, chất lượng, UX, dữ liệu, quyền riêng tư, chữ ký, tương thích nền tảng và giấy phép. Thử nghiệm thay engine phải có phương án rollback bằng commit mới; không force-push, không phá dữ liệu.
- Giữ quy tắc version, CI và phát hành hiện có; chỉ sửa nhánh được phép, không tự merge main/Stable hay công bố release thử nghiệm. Chính sách này không cấp quyền triển khai production.
- Tiếp tục tìm cơ hội cải thiện sau khi đạt mục tiêu, nhưng không đổi vô ích. Thực hiện nghiên cứu trong mỗi phiên/vòng runner thực tế, không giả định agent chạy ngầm ngoài phiên.

