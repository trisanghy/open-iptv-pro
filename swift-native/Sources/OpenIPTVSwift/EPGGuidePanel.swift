import SwiftUI
import OpenIPTVCore

struct EPGGuidePanel: View {
    @ObservedObject var model: LibraryModel
    @ObservedObject var recordings: RecordingCenter
    @Environment(\.dismiss) private var dismiss
    @State private var channelID = ""
    @State private var day = Date()
    @State private var query = ""
    @State private var scheduleMessage = ""
    private var channel: IPTVChannel? { model.enabledChannels.first { $0.id == channelID } }
    private var entries: [IPTVProgram] {
        guard let channel else { return [] }
        let list = model.guideSchedule(channel,day:day)
        let term = IPTVParser.folded(query)
        return term.isEmpty ? list : list.filter {
            IPTVParser.folded($0.title + " " + $0.description).contains(term)
        }
    }
    var body: some View {
        VStack(alignment:.leading,spacing:12) {
            HStack {
                Label("Lịch phát sóng",systemImage:"calendar.badge.clock").font(.title2.bold())
                Spacer()
                Button("Đóng") { dismiss() }.keyboardShortcut(.cancelAction)
            }
            HStack {
                Picker("Kênh",selection:$channelID) {
                    Text("Chọn kênh").tag("")
                    ForEach(model.enabledChannels) { Text($0.name).tag($0.id) }
                }.frame(maxWidth:380)
                Button("Hôm nay") { day = Date() }
                DatePicker("Ngày",selection:$day,displayedComponents:.date)
                Spacer()
            }
            if let channel {
                HStack {
                    Text("XMLTV: " + (model.resolvedEPG(for:channel) ?? "Chưa khớp kênh")).font(.caption)
                    Spacer()
                    Picker("Ánh xạ thủ công", selection:Binding(get:{model.mapping(for:channel)},set:{model.setMapping($0,for:channel)})) {
                        Text("Tự động").tag("")
                        ForEach(model.epgStations,id:\.self) { Text($0).tag($0) }
                    }.frame(maxWidth:320)
                }
            }
            HStack {
                TextField("Tìm tên chương trình hoặc nội dung",text:$query).textFieldStyle(.roundedBorder)
                Stepper("Lệch \(model.epgOffset) phút",value:$model.epgOffset,in:-720...720,step:15)
                    .onChange(of:model.epgOffset){_ in model.persist()}
            }
            HStack {
                Text("\(entries.count) chương trình · \(model.pendingReminders.count) lịch nhắc").font(.caption).foregroundStyle(.secondary)
                Spacer()
                Button("Nhập XMLTV") { model.importEPGFile() }
                Button("Cập nhật URL") { model.importEPGURL() }.disabled(model.epgURL.isEmpty || model.working)
            }
            if !scheduleMessage.isEmpty { Text(scheduleMessage).font(.caption).foregroundStyle(.secondary) }
            if !recordings.error.isEmpty { Text(recordings.error).font(.caption).foregroundStyle(.red) }
            if recordings.ffmpeg == nil { Text("Hẹn ghi cần FFmpeg; chưa tìm thấy trên máy.").font(.caption).foregroundStyle(.secondary) }
            if entries.isEmpty {
                Spacer()
                Text(model.programs.isEmpty ? "Chưa nhập lịch XMLTV." : "Không có chương trình cho kênh/ngày hoặc từ khóa này.")
                    .foregroundStyle(.secondary).frame(maxWidth:.infinity)
                Spacer()
            } else {
                TimelineView(.periodic(from:.now,by:30)) { context in
                    List(Array(entries.enumerated()),id:\.offset) { _, program in
                        HStack(alignment:.top,spacing:12) {
                            VStack(alignment:.leading,spacing:4) {
                                Text(program.start.formatted(date:.omitted,time:.shortened)).bold()
                                Text(program.stop.formatted(date:.omitted,time:.shortened)).font(.caption).foregroundStyle(.secondary)
                            }.frame(width:74,alignment:.leading)
                            VStack(alignment:.leading,spacing:4) {
                                Text(program.title).font(.headline)
                                if !program.description.isEmpty {
                                    Text(program.description).font(.caption).foregroundStyle(.secondary).lineLimit(3)
                                }
                                if program.start <= context.date && context.date < program.stop {
                                    ProgressView(value:max(0,min(1,context.date.timeIntervalSince(program.start)/max(1,program.stop.timeIntervalSince(program.start)))))
                                }
                            }.frame(maxWidth:.infinity,alignment:.leading)
                            if let channel, program.stop > context.date {
                                Button(program.start <= context.date ? "Ghi ngay" : "Hẹn ghi") {
                                    let count = recordings.jobs.count
                                    recordings.error = ""
                                    recordings.add(channel:channel,start:max(Date(),program.start),end:program.stop,title:program.title)
                                    scheduleMessage = recordings.jobs.count > count ? "Đã thêm lịch ghi: " + program.title : "Chưa thêm được lịch ghi."
                                }
                                if program.start > context.date {
                                    Button(model.hasReminder(program) ? "Bỏ nhắc" : "Nhắc 10 phút") {
                                        model.toggleReminder(program, channel: channel)
                                        scheduleMessage = model.message
                                    }
                                }
                                if program.start <= context.date {
                                    Button("Xem") { model.select(channel); dismiss() }
                                }
                            }
                        }.padding(.vertical,6)
                    }
                }
            }
        }.padding(24).frame(width:850,height:640)
        .onAppear { channelID = model.selectedChannel.flatMap { model.library.channelEnabled($0.id) ? $0.id : nil } ?? model.enabledChannels.first?.id ?? "" }
    }
}
