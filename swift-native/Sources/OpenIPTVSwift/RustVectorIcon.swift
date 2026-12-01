import SwiftUI

// Generated from original Rust renderer/app-icons.js and web-player-icons.css.
// Source revision bc3ff4ab505c13f731b9be9e9bd5d68be397c2dc; no SF Symbol substitution for these glyphs.
// Original 24x24 SVG geometry translated into native CoreGraphics paths.
struct RustVectorIcon: View {
    let name: String
    var size: CGFloat = 21
    var ink: Color = .primary
    var body: some View {
        Canvas { context, dimensions in
            var g = context
            g.scaleBy(x: dimensions.width / 24, y: dimensions.height / 24)
            switch name {
            case "nav-tv":
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 3, y: 4, width: 18, height: 14), cornerSize: CGSize(width: 2.5, height: 2.5))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 8, y: 21))
                p.addLine(to: CGPoint(x: 16, y: 21))
                p.move(to: CGPoint(x: 12, y: 18))
                p.addLine(to: CGPoint(x: 12, y: 21))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 10, y: 8))
                p.addLine(to: CGPoint(x: 15, y: 11))
                p.addLine(to: CGPoint(x: 10, y: 14))
                p.closeSubpath()
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-fav":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 12, y: 2.8))
                p.addLine(to: CGPoint(x: 14.85, y: 8.6))
                p.addLine(to: CGPoint(x: 21.25, y: 9.53))
                p.addLine(to: CGPoint(x: 16.62, y: 14.03))
                p.addLine(to: CGPoint(x: 17.71, y: 20.38))
                p.addLine(to: CGPoint(x: 12, y: 17.39))
                p.addLine(to: CGPoint(x: 6.29, y: 20.39))
                p.addLine(to: CGPoint(x: 7.38, y: 14.04))
                p.addLine(to: CGPoint(x: 2.75, y: 9.54))
                p.addLine(to: CGPoint(x: 9.15, y: 8.61))
                p.closeSubpath()
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-epg":
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 3.2, y: 4.7, width: 17.6, height: 16), cornerSize: CGSize(width: 2.7, height: 2.7))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 7.5, y: 2.8))
                p.addLine(to: CGPoint(x: 7.5, y: 6.8))
                p.move(to: CGPoint(x: 16.5, y: 2.8))
                p.addLine(to: CGPoint(x: 16.5, y: 6.8))
                p.move(to: CGPoint(x: 3.5, y: 9))
                p.addLine(to: CGPoint(x: 20.5, y: 9))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 7.5, y: 13))
                p.addLine(to: CGPoint(x: 10.5, y: 13))
                p.move(to: CGPoint(x: 13.5, y: 13))
                p.addLine(to: CGPoint(x: 16.5, y: 13))
                p.move(to: CGPoint(x: 7.5, y: 17))
                p.addLine(to: CGPoint(x: 10.5, y: 17))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-multiview":
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 3, y: 3, width: 8, height: 8), cornerSize: CGSize(width: 1.8, height: 1.8))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 13, y: 3, width: 8, height: 8), cornerSize: CGSize(width: 1.8, height: 1.8))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 3, y: 13, width: 8, height: 8), cornerSize: CGSize(width: 1.8, height: 1.8))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 13, y: 13, width: 8, height: 8), cornerSize: CGSize(width: 1.8, height: 1.8))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-shots":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 4, y: 7))
                p.addLine(to: CGPoint(x: 7, y: 7))
                p.addLine(to: CGPoint(x: 8.7, y: 5))
                p.addLine(to: CGPoint(x: 15.3, y: 5))
                p.addLine(to: CGPoint(x: 17, y: 7))
                p.addLine(to: CGPoint(x: 20, y: 7))
                p.addCurve(to: CGPoint(x: 21.5, y: 8.5), control1: CGPoint(x: 20.82843, y: 7), control2: CGPoint(x: 21.5, y: 7.67157))
                p.addLine(to: CGPoint(x: 21.5, y: 18.5))
                p.addCurve(to: CGPoint(x: 20, y: 20), control1: CGPoint(x: 21.5, y: 19.32843), control2: CGPoint(x: 20.82843, y: 20))
                p.addLine(to: CGPoint(x: 4, y: 20))
                p.addCurve(to: CGPoint(x: 2.5, y: 18.5), control1: CGPoint(x: 3.17157, y: 20), control2: CGPoint(x: 2.5, y: 19.32843))
                p.addLine(to: CGPoint(x: 2.5, y: 8.5))
                p.addCurve(to: CGPoint(x: 4, y: 7), control1: CGPoint(x: 2.5, y: 7.67157), control2: CGPoint(x: 3.17157, y: 7))
                p.closeSubpath()
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 8.5, y: 9.5, width: 7, height: 7))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-folders":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 3, y: 6.5))
                p.addCurve(to: CGPoint(x: 5, y: 4.5), control1: CGPoint(x: 3, y: 5.39543), control2: CGPoint(x: 3.89543, y: 4.5))
                p.addLine(to: CGPoint(x: 9, y: 4.5))
                p.addLine(to: CGPoint(x: 11, y: 6.5))
                p.addLine(to: CGPoint(x: 19, y: 6.5))
                p.addCurve(to: CGPoint(x: 21, y: 8.5), control1: CGPoint(x: 20.10457, y: 6.5), control2: CGPoint(x: 21, y: 7.39543))
                p.addLine(to: CGPoint(x: 21, y: 18.5))
                p.addCurve(to: CGPoint(x: 19, y: 20.5), control1: CGPoint(x: 21, y: 19.60457), control2: CGPoint(x: 20.10457, y: 20.5))
                p.addLine(to: CGPoint(x: 5, y: 20.5))
                p.addCurve(to: CGPoint(x: 3, y: 18.5), control1: CGPoint(x: 3.89543, y: 20.5), control2: CGPoint(x: 3, y: 19.60457))
                p.closeSubpath()
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 3, y: 10))
                p.addLine(to: CGPoint(x: 21, y: 10))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-discovery":
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 4, y: 4, width: 16, height: 16))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 9, y: 9, width: 6, height: 6))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 12, y: 1))
                p.addLine(to: CGPoint(x: 12, y: 4))
                p.move(to: CGPoint(x: 12, y: 20))
                p.addLine(to: CGPoint(x: 12, y: 23))
                p.move(to: CGPoint(x: 1, y: 12))
                p.addLine(to: CGPoint(x: 4, y: 12))
                p.move(to: CGPoint(x: 20, y: 12))
                p.addLine(to: CGPoint(x: 23, y: 12))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-sources":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 4, y: 6))
                p.addLine(to: CGPoint(x: 15, y: 6))
                p.move(to: CGPoint(x: 4, y: 12))
                p.addLine(to: CGPoint(x: 15, y: 12))
                p.move(to: CGPoint(x: 4, y: 18))
                p.addLine(to: CGPoint(x: 15, y: 18))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 17.4, y: 4.4, width: 3.2, height: 3.2))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 17.4, y: 10.4, width: 3.2, height: 3.2))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 17.4, y: 16.4, width: 3.2, height: 3.2))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-health":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 2.7, y: 12))
                p.addLine(to: CGPoint(x: 6.8, y: 12))
                p.addLine(to: CGPoint(x: 8.9, y: 7.7))
                p.addLine(to: CGPoint(x: 12.1, y: 16.7))
                p.addLine(to: CGPoint(x: 14.4, y: 12.1))
                p.addLine(to: CGPoint(x: 21.3, y: 12.1))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 4.5, y: 5.5))
                p.addCurve(to: CGPoint(x: 12, y: 6.8), control1: CGPoint(x: 7.5, y: 3), control2: CGPoint(x: 9.5, y: 4.9))
                p.addCurve(to: CGPoint(x: 19.5, y: 5.4), control1: CGPoint(x: 14.6, y: 4.8), control2: CGPoint(x: 16.9, y: 2.9))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-doctor":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 6, y: 3))
                p.addLine(to: CGPoint(x: 6, y: 8.2))
                p.addCurve(to: CGPoint(x: 12, y: 14.2), control1: CGPoint(x: 6, y: 11.51371), control2: CGPoint(x: 8.68629, y: 14.2))
                p.addCurve(to: CGPoint(x: 18, y: 8.2), control1: CGPoint(x: 15.31371, y: 14.2), control2: CGPoint(x: 18, y: 11.51371))
                p.addLine(to: CGPoint(x: 18, y: 3))
                p.move(to: CGPoint(x: 4, y: 3))
                p.addLine(to: CGPoint(x: 8, y: 3))
                p.move(to: CGPoint(x: 16, y: 3))
                p.addLine(to: CGPoint(x: 20, y: 3))
                p.move(to: CGPoint(x: 12, y: 14.3))
                p.addLine(to: CGPoint(x: 12, y: 16.4))
                p.addCurve(to: CGPoint(x: 16, y: 20.4), control1: CGPoint(x: 12, y: 18.60914), control2: CGPoint(x: 13.79086, y: 20.4))
                p.addCurve(to: CGPoint(x: 20, y: 16.4), control1: CGPoint(x: 18.20914, y: 20.4), control2: CGPoint(x: 20, y: 18.60914))
                p.addLine(to: CGPoint(x: 20, y: 15.5))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 18, y: 11, width: 4, height: 4))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-profiles":
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 6, y: 5, width: 6, height: 6))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 3.5, y: 19))
                p.addLine(to: CGPoint(x: 3.5, y: 17.5))
                p.addCurve(to: CGPoint(x: 9, y: 12), control1: CGPoint(x: 3.5, y: 14.46243), control2: CGPoint(x: 5.96243, y: 12))
                p.addCurve(to: CGPoint(x: 14.5, y: 17.5), control1: CGPoint(x: 12.03757, y: 12), control2: CGPoint(x: 14.5, y: 14.46243))
                p.addLine(to: CGPoint(x: 14.5, y: 19))
                p.closeSubpath()
                p.move(to: CGPoint(x: 17, y: 6.1))
                p.addCurve(to: CGPoint(x: 19.23189, y: 9), control1: CGPoint(x: 18.31566, y: 6.44847), control2: CGPoint(x: 19.23189, y: 7.63897))
                p.addCurve(to: CGPoint(x: 17, y: 11.9), control1: CGPoint(x: 19.23189, y: 10.36103), control2: CGPoint(x: 18.31566, y: 11.55153))
                p.move(to: CGPoint(x: 17.5, y: 14.2))
                p.addCurve(to: CGPoint(x: 21, y: 18.9), control1: CGPoint(x: 19.7, y: 15), control2: CGPoint(x: 21, y: 16.5))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-export":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 12, y: 3))
                p.addLine(to: CGPoint(x: 12, y: 15))
                p.move(to: CGPoint(x: 8, y: 11))
                p.addLine(to: CGPoint(x: 12, y: 15))
                p.addLine(to: CGPoint(x: 16, y: 11))
                p.move(to: CGPoint(x: 4.5, y: 17))
                p.addLine(to: CGPoint(x: 4.5, y: 19))
                p.addCurve(to: CGPoint(x: 6.5, y: 21), control1: CGPoint(x: 4.5, y: 20.10457), control2: CGPoint(x: 5.39543, y: 21))
                p.addLine(to: CGPoint(x: 17.5, y: 21))
                p.addCurve(to: CGPoint(x: 19.5, y: 19), control1: CGPoint(x: 18.60457, y: 21), control2: CGPoint(x: 19.5, y: 20.10457))
                p.addLine(to: CGPoint(x: 19.5, y: 17))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-settings":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 4, y: 6))
                p.addLine(to: CGPoint(x: 20, y: 6))
                p.move(to: CGPoint(x: 4, y: 12))
                p.addLine(to: CGPoint(x: 20, y: 12))
                p.move(to: CGPoint(x: 4, y: 18))
                p.addLine(to: CGPoint(x: 20, y: 18))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 7, y: 4, width: 4, height: 4))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 14, y: 10, width: 4, height: 4))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 8, y: 16, width: 4, height: 4))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-file":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 4, y: 7))
                p.addLine(to: CGPoint(x: 4, y: 5.5))
                p.addCurve(to: CGPoint(x: 6.5, y: 3), control1: CGPoint(x: 4, y: 4.11929), control2: CGPoint(x: 5.11929, y: 3))
                p.addLine(to: CGPoint(x: 10, y: 3))
                p.addLine(to: CGPoint(x: 12.5, y: 6))
                p.addLine(to: CGPoint(x: 19, y: 6))
                p.addCurve(to: CGPoint(x: 21, y: 8), control1: CGPoint(x: 20.10457, y: 6), control2: CGPoint(x: 21, y: 6.89543))
                p.addLine(to: CGPoint(x: 21, y: 18.5))
                p.addCurve(to: CGPoint(x: 18.5, y: 21), control1: CGPoint(x: 21, y: 19.88071), control2: CGPoint(x: 19.88071, y: 21))
                p.addLine(to: CGPoint(x: 6.5, y: 21))
                p.addCurve(to: CGPoint(x: 4, y: 18.5), control1: CGPoint(x: 5.11929, y: 21), control2: CGPoint(x: 4, y: 19.88071))
                p.closeSubpath()
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 4, y: 11))
                p.addLine(to: CGPoint(x: 21, y: 11))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-url":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 9, y: 15))
                p.addLine(to: CGPoint(x: 15, y: 9))
                p.move(to: CGPoint(x: 9, y: 8))
                p.addLine(to: CGPoint(x: 7, y: 8))
                p.addCurve(to: CGPoint(x: 3, y: 12), control1: CGPoint(x: 4.79086, y: 8), control2: CGPoint(x: 3, y: 9.79086))
                p.addCurve(to: CGPoint(x: 7, y: 16), control1: CGPoint(x: 3, y: 14.20914), control2: CGPoint(x: 4.79086, y: 16))
                p.addLine(to: CGPoint(x: 9, y: 16))
                p.move(to: CGPoint(x: 15, y: 16))
                p.addLine(to: CGPoint(x: 17, y: 16))
                p.addCurve(to: CGPoint(x: 21, y: 12), control1: CGPoint(x: 19.20914, y: 16), control2: CGPoint(x: 21, y: 14.20914))
                p.addCurve(to: CGPoint(x: 17, y: 8), control1: CGPoint(x: 21, y: 9.79086), control2: CGPoint(x: 19.20914, y: 8))
                p.addLine(to: CGPoint(x: 15, y: 8))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-refresh":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 20, y: 7.5))
                p.addCurve(to: CGPoint(x: 12.95483, y: 2.20174), control1: CGPoint(x: 18.82243, y: 4.55904), control2: CGPoint(x: 16.10706, y: 2.51697))
                p.addCurve(to: CGPoint(x: 5, y: 6), control1: CGPoint(x: 9.80259, y: 1.88652), control2: CGPoint(x: 6.73662, y: 3.35046))
                p.addLine(to: CGPoint(x: 3, y: 8))
                p.move(to: CGPoint(x: 3, y: 4))
                p.addLine(to: CGPoint(x: 3, y: 8))
                p.addLine(to: CGPoint(x: 7, y: 8))
                p.move(to: CGPoint(x: 4, y: 16.5))
                p.addCurve(to: CGPoint(x: 11.04517, y: 21.79826), control1: CGPoint(x: 5.17757, y: 19.44096), control2: CGPoint(x: 7.89294, y: 21.48303))
                p.addCurve(to: CGPoint(x: 19, y: 18), control1: CGPoint(x: 14.19741, y: 22.11348), control2: CGPoint(x: 17.26338, y: 20.64954))
                p.addLine(to: CGPoint(x: 21, y: 16))
                p.move(to: CGPoint(x: 21, y: 20))
                p.addLine(to: CGPoint(x: 21, y: 16))
                p.addLine(to: CGPoint(x: 17, y: 16))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-upgrade":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 12, y: 17))
                p.addLine(to: CGPoint(x: 12, y: 4))
                p.move(to: CGPoint(x: 7, y: 9))
                p.addLine(to: CGPoint(x: 12, y: 4))
                p.addLine(to: CGPoint(x: 17, y: 9))
                p.move(to: CGPoint(x: 5, y: 18))
                p.addLine(to: CGPoint(x: 5, y: 20))
                p.addLine(to: CGPoint(x: 19, y: 20))
                p.addLine(to: CGPoint(x: 19, y: 18))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "nav-cast":
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 3, y: 4, width: 18, height: 16), cornerSize: CGSize(width: 2.5, height: 2.5))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 4, y: 14))
                p.addCurve(to: CGPoint(x: 10, y: 20), control1: CGPoint(x: 7.31371, y: 14), control2: CGPoint(x: 10, y: 16.68629))
                p.move(to: CGPoint(x: 4, y: 10))
                p.addCurve(to: CGPoint(x: 14, y: 20), control1: CGPoint(x: 9.52285, y: 10), control2: CGPoint(x: 14, y: 14.47715))
                p.move(to: CGPoint(x: 4, y: 19.5))
                p.addLine(to: CGPoint(x: 4.5, y: 19.5))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.75, lineCap: .round, lineJoin: .round))
                }
            case "prev":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 19, y: 20))
                p.addLine(to: CGPoint(x: 9, y: 12))
                p.addLine(to: CGPoint(x: 19, y: 4))
                p.addLine(to: CGPoint(x: 19, y: 20))
                p.closeSubpath()
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 5, y: 19))
                p.addLine(to: CGPoint(x: 5, y: 5))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "next":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 5, y: 4))
                p.addLine(to: CGPoint(x: 15, y: 12))
                p.addLine(to: CGPoint(x: 5, y: 20))
                p.addLine(to: CGPoint(x: 5, y: 4))
                p.closeSubpath()
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 19, y: 5))
                p.addLine(to: CGPoint(x: 19, y: 19))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "play":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 8, y: 5))
                p.addLine(to: CGPoint(x: 19, y: 12))
                p.addLine(to: CGPoint(x: 8, y: 19))
                p.addLine(to: CGPoint(x: 8, y: 5))
                p.closeSubpath()
                g.fill(p, with: .color(ink))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "pause":
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 5, y: 4, width: 5, height: 16), cornerSize: CGSize(width: 1, height: 1))
                g.fill(p, with: .color(ink))
                }
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 14, y: 4, width: 5, height: 16), cornerSize: CGSize(width: 1, height: 1))
                g.fill(p, with: .color(ink))
                }
            case "stop":
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 5, y: 5, width: 14, height: 14), cornerSize: CGSize(width: 2, height: 2))
                g.fill(p, with: .color(ink))
                }
            case "volume":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 11, y: 5))
                p.addLine(to: CGPoint(x: 6, y: 9))
                p.addLine(to: CGPoint(x: 3, y: 9))
                p.addLine(to: CGPoint(x: 3, y: 15))
                p.addLine(to: CGPoint(x: 6, y: 15))
                p.addLine(to: CGPoint(x: 11, y: 19))
                p.addLine(to: CGPoint(x: 11, y: 5))
                p.closeSubpath()
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 15, y: 9))
                p.addCurve(to: CGPoint(x: 16.35425, y: 12), control1: CGPoint(x: 15.861, y: 9.75933), control2: CGPoint(x: 16.35425, y: 10.852))
                p.addCurve(to: CGPoint(x: 15, y: 15), control1: CGPoint(x: 16.35425, y: 13.148), control2: CGPoint(x: 15.861, y: 14.24067))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 18, y: 6))
                p.addCurve(to: CGPoint(x: 20.7085, y: 12), control1: CGPoint(x: 19.722, y: 7.51866), control2: CGPoint(x: 20.7085, y: 9.704))
                p.addCurve(to: CGPoint(x: 18, y: 18), control1: CGPoint(x: 20.7085, y: 14.296), control2: CGPoint(x: 19.722, y: 16.48134))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "muted":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 11, y: 5))
                p.addLine(to: CGPoint(x: 6, y: 9))
                p.addLine(to: CGPoint(x: 3, y: 9))
                p.addLine(to: CGPoint(x: 3, y: 15))
                p.addLine(to: CGPoint(x: 6, y: 15))
                p.addLine(to: CGPoint(x: 11, y: 19))
                p.addLine(to: CGPoint(x: 11, y: 5))
                p.closeSubpath()
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 16, y: 9))
                p.addLine(to: CGPoint(x: 21, y: 15))
                p.move(to: CGPoint(x: 21, y: 9))
                p.addLine(to: CGPoint(x: 16, y: 15))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "cast":
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 3, y: 3, width: 18, height: 16), cornerSize: CGSize(width: 2, height: 2))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 3, y: 15))
                p.addCurve(to: CGPoint(x: 9, y: 21), control1: CGPoint(x: 6.31371, y: 15), control2: CGPoint(x: 9, y: 17.68629))
                p.move(to: CGPoint(x: 3, y: 11))
                p.addCurve(to: CGPoint(x: 13, y: 21), control1: CGPoint(x: 8.52285, y: 11), control2: CGPoint(x: 13, y: 15.47715))
                p.move(to: CGPoint(x: 3, y: 21))
                p.addLine(to: CGPoint(x: 3.01, y: 21))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "pip":
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 2, y: 3, width: 20, height: 18), cornerSize: CGSize(width: 2, height: 2))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 11, y: 12, width: 8, height: 6), cornerSize: CGSize(width: 1, height: 1))
                g.fill(p, with: .color(ink))
                }
            case "expand":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 8, y: 3))
                p.addLine(to: CGPoint(x: 5, y: 3))
                p.addCurve(to: CGPoint(x: 3, y: 5), control1: CGPoint(x: 3.89543, y: 3), control2: CGPoint(x: 3, y: 3.89543))
                p.addLine(to: CGPoint(x: 3, y: 8))
                p.move(to: CGPoint(x: 16, y: 3))
                p.addLine(to: CGPoint(x: 19, y: 3))
                p.addCurve(to: CGPoint(x: 21, y: 5), control1: CGPoint(x: 20.10457, y: 3), control2: CGPoint(x: 21, y: 3.89543))
                p.addLine(to: CGPoint(x: 21, y: 8))
                p.move(to: CGPoint(x: 21, y: 16))
                p.addLine(to: CGPoint(x: 21, y: 19))
                p.addCurve(to: CGPoint(x: 19, y: 21), control1: CGPoint(x: 21, y: 20.10457), control2: CGPoint(x: 20.10457, y: 21))
                p.addLine(to: CGPoint(x: 16, y: 21))
                p.move(to: CGPoint(x: 8, y: 21))
                p.addLine(to: CGPoint(x: 5, y: 21))
                p.addCurve(to: CGPoint(x: 3, y: 19), control1: CGPoint(x: 3.89543, y: 21), control2: CGPoint(x: 3, y: 20.10457))
                p.addLine(to: CGPoint(x: 3, y: 16))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "shrink":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 3, y: 10))
                p.addLine(to: CGPoint(x: 10, y: 10))
                p.addLine(to: CGPoint(x: 10, y: 3))
                p.move(to: CGPoint(x: 21, y: 14))
                p.addLine(to: CGPoint(x: 14, y: 14))
                p.addLine(to: CGPoint(x: 14, y: 21))
                p.move(to: CGPoint(x: 14, y: 3))
                p.addLine(to: CGPoint(x: 14, y: 10))
                p.addLine(to: CGPoint(x: 21, y: 10))
                p.move(to: CGPoint(x: 3, y: 14))
                p.addLine(to: CGPoint(x: 10, y: 14))
                p.addLine(to: CGPoint(x: 10, y: 21))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "star":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 12, y: 2))
                p.addLine(to: CGPoint(x: 15, y: 8.2))
                p.addLine(to: CGPoint(x: 21.8, y: 9.2))
                p.addLine(to: CGPoint(x: 16.9, y: 14))
                p.addLine(to: CGPoint(x: 18.05, y: 20.8))
                p.addLine(to: CGPoint(x: 12, y: 17.5))
                p.addLine(to: CGPoint(x: 5.95, y: 20.8))
                p.addLine(to: CGPoint(x: 7.1, y: 14))
                p.addLine(to: CGPoint(x: 2.2, y: 9.2))
                p.addLine(to: CGPoint(x: 9, y: 8.2))
                p.addLine(to: CGPoint(x: 12, y: 2))
                p.closeSubpath()
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "starfill":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 12, y: 2))
                p.addLine(to: CGPoint(x: 15, y: 8.2))
                p.addLine(to: CGPoint(x: 21.8, y: 9.2))
                p.addLine(to: CGPoint(x: 16.9, y: 14))
                p.addLine(to: CGPoint(x: 18.05, y: 20.8))
                p.addLine(to: CGPoint(x: 12, y: 17.5))
                p.addLine(to: CGPoint(x: 5.95, y: 20.8))
                p.addLine(to: CGPoint(x: 7.1, y: 14))
                p.addLine(to: CGPoint(x: 2.2, y: 9.2))
                p.addLine(to: CGPoint(x: 9, y: 8.2))
                p.addLine(to: CGPoint(x: 12, y: 2))
                p.closeSubpath()
                g.fill(p, with: .color(ink))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "calendar":
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 3, y: 5, width: 18, height: 16), cornerSize: CGSize(width: 2, height: 2))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 7, y: 3))
                p.addLine(to: CGPoint(x: 7, y: 7))
                p.move(to: CGPoint(x: 17, y: 3))
                p.addLine(to: CGPoint(x: 17, y: 7))
                p.move(to: CGPoint(x: 3, y: 10))
                p.addLine(to: CGPoint(x: 21, y: 10))
                p.move(to: CGPoint(x: 7, y: 14))
                p.addLine(to: CGPoint(x: 10, y: 14))
                p.move(to: CGPoint(x: 14, y: 14))
                p.addLine(to: CGPoint(x: 17, y: 14))
                p.move(to: CGPoint(x: 7, y: 18))
                p.addLine(to: CGPoint(x: 10, y: 18))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "rewind":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 3, y: 11))
                p.addCurve(to: CGPoint(x: 10.35742, y: 2.142), control1: CGPoint(x: 2.99558, y: 6.65947), control2: CGPoint(x: 6.08979, y: 2.93418))
                p.addCurve(to: CGPoint(x: 20.40371, y: 7.76941), control1: CGPoint(x: 14.62504, y: 1.34981), control2: CGPoint(x: 18.85008, y: 3.71646))
                p.addCurve(to: CGPoint(x: 16.69325, y: 18.67025), control1: CGPoint(x: 21.95734, y: 11.82236), control2: CGPoint(x: 20.39688, y: 16.40678))
                p.addCurve(to: CGPoint(x: 5.3, y: 17), control1: CGPoint(x: 12.98961, y: 20.93372), control2: CGPoint(x: 8.19811, y: 20.23128))
                p.move(to: CGPoint(x: 3, y: 3))
                p.addLine(to: CGPoint(x: 3, y: 11))
                p.addLine(to: CGPoint(x: 11, y: 11))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 8.5, y: 13.5))
                p.addLine(to: CGPoint(x: 10.5, y: 13.5))
                p.addLine(to: CGPoint(x: 10.5, y: 18.5))
                p.move(to: CGPoint(x: 15, y: 13.5))
                p.addLine(to: CGPoint(x: 15.5, y: 13.5))
                p.addCurve(to: CGPoint(x: 17.5, y: 15.5), control1: CGPoint(x: 16.60457, y: 13.5), control2: CGPoint(x: 17.5, y: 14.39543))
                p.addCurve(to: CGPoint(x: 15.5, y: 17.5), control1: CGPoint(x: 17.5, y: 16.60457), control2: CGPoint(x: 16.60457, y: 17.5))
                p.addLine(to: CGPoint(x: 15, y: 17.5))
                p.addLine(to: CGPoint(x: 15, y: 13.5))
                p.closeSubpath()
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "clock":
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 3, y: 3, width: 18, height: 18))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 12, y: 7))
                p.addLine(to: CGPoint(x: 12, y: 12))
                p.addLine(to: CGPoint(x: 16, y: 14))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "live":
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 10, y: 10, width: 4, height: 4))
                g.fill(p, with: .color(ink))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 8.5, y: 8.5))
                p.addCurve(to: CGPoint(x: 8.5, y: 15.5), control1: CGPoint(x: 6.59429, y: 10.44422), control2: CGPoint(x: 6.59429, y: 13.55578))
                p.move(to: CGPoint(x: 15.5, y: 8.5))
                p.addCurve(to: CGPoint(x: 15.5, y: 15.5), control1: CGPoint(x: 17.40571, y: 10.44422), control2: CGPoint(x: 17.40571, y: 13.55578))
                p.move(to: CGPoint(x: 5.5, y: 5.5))
                p.addCurve(to: CGPoint(x: 2.72495, y: 12), control1: CGPoint(x: 3.72736, y: 7.19763), control2: CGPoint(x: 2.72495, y: 9.54558))
                p.addCurve(to: CGPoint(x: 5.5, y: 18.5), control1: CGPoint(x: 2.72495, y: 14.45442), control2: CGPoint(x: 3.72736, y: 16.80237))
                p.move(to: CGPoint(x: 18.5, y: 5.5))
                p.addCurve(to: CGPoint(x: 21.27505, y: 12), control1: CGPoint(x: 20.27264, y: 7.19763), control2: CGPoint(x: 21.27505, y: 9.54558))
                p.addCurve(to: CGPoint(x: 18.5, y: 18.5), control1: CGPoint(x: 21.27505, y: 14.45442), control2: CGPoint(x: 20.27264, y: 16.80237))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "record":
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 5, y: 5, width: 14, height: 14))
                g.fill(p, with: .color(ink))
                }
            case "sliders":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 4, y: 6))
                p.addLine(to: CGPoint(x: 20, y: 6))
                p.move(to: CGPoint(x: 4, y: 12))
                p.addLine(to: CGPoint(x: 20, y: 12))
                p.move(to: CGPoint(x: 4, y: 18))
                p.addLine(to: CGPoint(x: 20, y: 18))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 6.5, y: 3.5, width: 5, height: 5))
                g.fill(p, with: .color(ink))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 12.5, y: 9.5, width: 5, height: 5))
                g.fill(p, with: .color(ink))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 5.5, y: 15.5, width: 5, height: 5))
                g.fill(p, with: .color(ink))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "check":
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 3, y: 3, width: 18, height: 18))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.move(to: CGPoint(x: 8, y: 12))
                p.addLine(to: CGPoint(x: 11, y: 15))
                p.addLine(to: CGPoint(x: 16, y: 9))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "camera":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 3, y: 7))
                p.addLine(to: CGPoint(x: 7, y: 7))
                p.addLine(to: CGPoint(x: 9, y: 4))
                p.addLine(to: CGPoint(x: 15, y: 4))
                p.addLine(to: CGPoint(x: 17, y: 7))
                p.addLine(to: CGPoint(x: 21, y: 7))
                p.addLine(to: CGPoint(x: 21, y: 20))
                p.addLine(to: CGPoint(x: 3, y: 20))
                p.addLine(to: CGPoint(x: 3, y: 7))
                p.closeSubpath()
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addEllipse(in: CGRect(x: 8, y: 9, width: 8, height: 8))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "grid":
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 3, y: 3, width: 7, height: 7), cornerSize: CGSize(width: 1, height: 1))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 14, y: 3, width: 7, height: 7), cornerSize: CGSize(width: 1, height: 1))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 3, y: 14, width: 7, height: 7), cornerSize: CGSize(width: 1, height: 1))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
                do {
                var p = Path()
                p.addRoundedRect(in: CGRect(x: 14, y: 14, width: 7, height: 7), cornerSize: CGSize(width: 1, height: 1))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            case "download":
                do {
                var p = Path()
                p.move(to: CGPoint(x: 12, y: 3))
                p.addLine(to: CGPoint(x: 12, y: 15))
                p.move(to: CGPoint(x: 8, y: 11))
                p.addLine(to: CGPoint(x: 12, y: 15))
                p.addLine(to: CGPoint(x: 16, y: 11))
                p.move(to: CGPoint(x: 4, y: 17))
                p.addLine(to: CGPoint(x: 4, y: 21))
                p.addLine(to: CGPoint(x: 20, y: 21))
                p.addLine(to: CGPoint(x: 20, y: 17))
                g.stroke(p, with: .color(ink), style: StrokeStyle(lineWidth: 1.85, lineCap: .round, lineJoin: .round))
                }
            default: break
            }
        }.frame(width: size, height: size).accessibilityHidden(true)
    }
}
