# Xây dựng Website hỗ trợ thi chứng chỉ tiếng Anh Cambridge

Đồ án chuyên ngành — Khoa Công nghệ Thông tin, Trường Kỹ thuật và Công nghệ.

Hệ thống thi tiếng Anh trên máy tính cho phòng thi của **Trung tâm Anh ngữ Victory**, tái hiện trải nghiệm thi máy Cambridge (nền tảng Inspera): bố cục đề, định dạng câu hỏi, giao diện thí sinh và cổng giám thị. Đồ án chuyên ngành gồm **A2 Key for Schools** và **B1 Preliminary for Schools**; IELTS (định dạng đề không cố định) để dành cho đồ án tốt nghiệp / báo cáo thực tập.

Quy trình gồm: nhập đề và đáp án, tạo kỳ thi, cấp tài khoản thí sinh, thí sinh làm bài trong trình duyệt khóa tại trung tâm, giám thị theo dõi cả phòng theo thời gian thực và xử lý sự cố, hệ thống tự chấm Reading/Listening theo đáp án, giáo viên chấm Writing.

> Hệ thống **không** kết nối với hệ thống thật của Cambridge/Inspera. Đề thi do trung tâm Victory cung cấp; repository công khai không chứa đề thật.

## Thông tin

| | |
|---|---|
| **Sinh viên** | Trần Hoàng Long — MSSV 110123025 — Lớp DA23TTA |
| **Email** | thlong190705@gmail.com |
| **Điện thoại** | 0342478051 |
| **GVHD** | ThS. Nhan Minh Phúc |

## Bài toán

Thi máy khó ở khâu vận hành: giám thị phải tạm dừng đúng thí sinh, cộng giờ bù, tua lại phần nghe khi lỗi âm thanh, và không được bấm nhầm lệnh kết thúc (không hoàn tác được). Buổi tập huấn chính thức chỉ ~20 phút mỗi phần, tài khoản thí sinh ảo dùng một lần. Website này cho phép:

- **Thí sinh** thi thử, làm quen giao diện thi máy.
- **Giám thị** tập các thao tác xử lý sự cố.
- **Trung tâm** kiểm tra phòng máy và tổ chức thi thử bằng đề tự soạn.

## Chức năng chính

- **Mô hình hai tầng:** một kỳ thi (Parent) gồm nhiều phần thi (Child), số phần và thứ tự tùy loại bài thi — mỗi phần giám sát riêng.
- **Đồng hồ làm bài do server nắm**, tự nộp khi hết giờ.
- **Cổng giám thị thời gian thực (SignalR):** bảng theo dõi cả phòng, chọn nhiều thí sinh thao tác cùng lúc; tạm dừng / làm tiếp, cộng giờ bù, sửa giờ kết thúc (*End now / End at / End in*), tua lại phần nghe.
- **Màn hình thí sinh:** vào thi bằng mã PIN, làm bài, ghi chú, đánh dấu câu, đổi cỡ chữ và độ tương phản.
- **Safe Exam Browser:** server kiểm tra cấu hình SEB (Config Key trong header của mọi yêu cầu) mới cho vào thi; vi phạm hiển thị cảnh báo cho giám thị.
- **Năm vai trò** (theo yêu cầu Victory 16/10/2026): **admin** tạo mọi tài khoản nhân sự; **quản trị viên** phụ trách từng mảng (đề thi, kỳ thi, thí sinh, trung tâm) — được tạo và sửa, không được xoá; **giám khảo** chấm Writing của những bài được chia cho mình; **giám thị**; **thí sinh**. Mỗi vai trò có thể có nhiều người và **mỗi người chỉ thấy phần mình làm** (Victory 29/10): quản lý đề chỉ thấy đề và đề trộn mình tạo (kể cả hình, file nghe), quản lý kỳ thi chỉ thấy phiên mình tạo, quản lý thí sinh chỉ thấy phiên được gán, giám thị chỉ thấy phiên được gán; admin thấy tất cả. Phiên thi cảnh báo khi thiếu giám thị (Cambridge: ít nhất 1 giám thị cho 25 thí sinh mỗi phòng).
- **Chấm Writing ẩn danh** (Victory 29/10): bài Writing được chia ngẫu nhiên và đều cho các giám khảo của phiên (20 bài, 4 giám khảo → mỗi người 5 bài); giám khảo chỉ thấy mã bài 6 ký tự và phần Writing, không thấy tên thí sinh, Reading hay bảng điểm; bảng điểm có tên chỉ admin xem, kèm mã bài và giám khảo chấm.
- **Trộn đề** (theo yêu cầu Victory 20/10, mở rộng 29/10/2026): 2–6 đề gốc cùng khuôn được trộn theo từng part thành số đề người quản lý đề chọn, từ 4 đến 3 × số đề gốc; các đề cùng nhóm không trùng part nào và ngồi cạnh nhau trong cùng dãy; hai máy kề nhau — ngang, dọc, chéo — không bao giờ cùng đề; thí sinh đổi máy giữa giờ vẫn giữ đề đã làm.
- **Nhập đề A2/B1**: trang Papers lọc theo cấp độ, phần thi, trạng thái, tên; Import from PDF chọn cấp độ và phần thi trước rồi chỉ hỏi những file cần (B1 Writing không có đáp án, Listening một file nghe mỗi part), server từ chối PDF có trang bìa khác lựa chọn; đề trắng soạn trên web có cho cả 5 phần thi A2 và B1.
- **Kết thúc cả kỳ thi và sửa đáp án:** giám thị có nút *End all* (kết thúc cả bài thi cho mọi thí sinh, hai lần bấm để xác nhận; nút *Use test end time* trên trang kỳ thi trả lại giờ kết thúc, kể cả khi phần đang làm đã bị nộp: phần đã nộp giữ nguyên, các phần sau đủ giờ); *End now* chỉ rút ngắn giờ, không bao giờ kéo dài. Admin sửa đáp án của đề đã xuất bản, các bài đã chấm được chấm lại và mỗi lần sửa được ghi nhật ký.
- **Không mất bài làm:** bài gõ dở được lưu lại khi tạm dừng, mất mạng hay đóng tab, và gửi lại khi vào lại; sau khi tạm dừng hoặc tua lại, đoạn nghe tự phát lại.
- **Nhật ký giám thị:** trang kỳ thi có *Invigilator log* liệt kê mọi thao tác của giám thị (giờ, thao tác, số phút, thí sinh, phần thi, lý do, người làm), tải được dạng CSV để làm biên bản sự cố.
- **Điểm theo thang Cambridge English Scale:** trang Results tách điểm theo bốn kỹ năng (A2: Reading & Writing tách thành Reading và Writing), quy đổi theo bảng của Cambridge cho đề luyện tập từ 2020, admin nhập điểm Speaking thi trực tiếp, rồi hệ thống tính điểm tổng, xếp loại và bậc CEFR (cả trong file CSV). Đây là điểm tham khảo mức sẵn sàng, không thay điểm kỳ thi thật.
- **Hai admin duyệt chéo:** mọi thao tác xoá (đề, kỳ thi, thí sinh) và thay đổi tài khoản (khoá/mở, đổi vai trò, đặt lại mật khẩu, thêm admin) thành yêu cầu chờ một admin *khác* duyệt; ai yêu cầu không tự duyệt được, mọi yêu cầu được lưu làm nhật ký.

**Ngoài phạm vi:** các cấp B2 First, C1 Advanced, C2 Proficiency; phần Speaking (thi trực tiếp, hệ thống chỉ nhận điểm do admin nhập); máy Mac/Chromebook; chạy nhiều server.

## Bài thi hỗ trợ

| Bài thi | Phần thi trên máy (theo thứ tự) |
|---|---|
| A2 Key for Schools | Reading & Writing (60 phút) → Listening (~30 phút) |
| B1 Preliminary for Schools | Reading (45 phút) → Writing (45 phút) → Listening (~30 phút) |
| IELTS Academic / General Training *(sau đồ án chuyên ngành)* | Listening (~30 phút) → Reading (60 phút) → Writing (60 phút) |

Cả ba bài thi đều triển khai trên cùng hệ thống Inspera, nên **quy trình làm bài và giám sát giống hệt nhau**; chỉ khác danh sách phần thi. Speaking thi trực tiếp, không làm trên hệ thống.

Thời lượng A2 Key và B1 Preliminary lấy theo *Exam Day Booklet for Digital exams (01/2026)*. Thời lượng IELTS lấy theo cấu trúc chuẩn của IELTS trên máy.

## Công nghệ

| Thành phần | Công nghệ |
|---|---|
| Backend | C#, ASP.NET Core Web API (.NET 10) |
| Thời gian thực | SignalR |
| Cơ sở dữ liệu | MySQL + Entity Framework Core |
| Frontend | React |
| Khóa trình duyệt | Safe Exam Browser (Windows) |

## Cấu trúc thư mục

Theo hướng dẫn tổ chức repository của Khoa:

```
├── docker/             docker-compose: MySQL + API + web (.env.example mẫu)
├── setup/              Bộ cài đặt, dữ liệu thử, hướng dẫn triển khai
├── src/
│   ├── backend/        ASP.NET Core (.NET 10): Domain, Infrastructure (EF Core), Api, Tests
│   └── frontend/       React + TypeScript: màn hình thí sinh, cổng nhân viên; test Playwright (e2e, thi thử)
├── progress-report/    Báo cáo tiến độ hằng tuần (bắt buộc)
└── thesis/             Tài liệu đồ án (bắt buộc)
    ├── doc/            Đề cương chi tiết, báo cáo (.docx), nội dung báo cáo dạng Markdown (report-src/)
    ├── pdf/            Bản PDF của quyển báo cáo
    ├── html/           Tài liệu dạng web
    ├── abs/            Slide trình bày (SlideTrinhBay_TranHoangLong.pptx), video demo (VideoDemo_TranHoangLong.mp4)
    ├── diagrams/       Sơ đồ thiết kế draw.io (use case, ERD)
    └── refs/           Tài liệu tham khảo
        ├── faculty-templates/   Quy định chung, mẫu đề cương/báo cáo, lịch thực hiện
        ├── cambridge-digital/   Tài liệu thi máy Cambridge / Inspera (chỉ giữ trên máy, không đưa lên kho)
        ├── inspera-ui-a2.md     Ghi chép giao diện bài thi mẫu A2 Key for Schools
        └── ielts-format.md      Format đề và dạng câu hỏi IELTS
```

## Thiết kế

Sơ đồ nguồn `.drawio` mở bằng [draw.io](https://www.drawio.com/); file `.drawio.png` có nhúng sơ đồ nên cũng mở lại để sửa được.

### Sơ đồ Use Case tổng quát

![Use Case](thesis/diagrams/use-case.drawio.png)

### Sơ đồ thực thể – quan hệ (ERD)

28 bảng chia bốn nhóm (sơ đồ vẽ lại ngày 07/11/2026, đã có bảng nhật ký sửa đáp án `answer_corrections`). Sơ đồ tổng quan cho thấy các nhóm tham chiếu nhau ra sao; mỗi nhóm có một ERD chi tiết, chỉ vẽ khoá ngoại trong nhóm, khoá ngoại sang nhóm khác ghi ngay sau cột (“→ exams”).

![ERD tổng quan](thesis/diagrams/erd.drawio.png)

- **[ERD toàn bộ](thesis/diagrams/erd-full.drawio.png)**: đủ 28 bảng với mọi cột và mọi quan hệ trên một sơ đồ (chỉ các khoá ngoại ghi người tạo, duyệt, chấm, gửi về `users` được ghi bằng chữ “→ users”).
- [Nội dung đề thi](thesis/diagrams/erd-content.drawio.png) · [Kỳ thi và thí sinh](thesis/diagrams/erd-exams.drawio.png) · [Làm bài, chấm điểm và giám sát](thesis/diagrams/erd-delivery.drawio.png) · [Tài khoản nhân sự và cấu hình](thesis/diagrams/erd-accounts.drawio.png)

Mọi cột trạng thái chỉ nhận đúng các giá trị của enum (ràng buộc CHECK sinh từ code); trạng thái lượt làm bài và các mốc thời gian phải khớp nhau; bài làm không bao giờ bị xoá dây chuyền khi xoá thí sinh, phần thi hay kỳ thi.

### Sơ đồ trạng thái lượt làm bài

![Trạng thái lượt làm bài](thesis/diagrams/attempt-state.drawio.png)

### Sơ đồ tuần tự

- [Thí sinh đăng nhập và bắt đầu phần thi](thesis/diagrams/seq-candidate-login.drawio.png)
- [Giám thị tạm dừng thí sinh (SignalR)](thesis/diagrams/seq-invigilator-pause.drawio.png)
- [Duyệt chéo hai admin](thesis/diagrams/seq-approval.drawio.png)

Đặc tả yêu cầu và đặc tả thiết kế + API (Word) nằm trong [thesis/doc](thesis/doc).

Quyển báo cáo `thesis/doc/BaoCao_DoAnChuyenNganh_TranHoangLong.docx` được dựng từ mẫu của Khoa và nội dung `thesis/doc/report-src/noidung.md` (tài liệu tham khảo IEEE trong `refs.py`): `python -I thesis/doc/report-src/build_report.py`, sau đó `powershell -ExecutionPolicy Bypass -File thesis/doc/report-src/update_fields.ps1` để Word cập nhật mục lục, danh mục bảng/hình (cần đóng file trong Word trước). Hình minh hoạ chương 1–2: `python -I thesis/diagrams/tools/gen_report_figs.py`.

## Kế hoạch thực hiện

| Tuần | Thời gian | Nội dung |
|---|---|---|
| 1 | 19/10 – 25/10/2026 | Thực hiện đề tài, GV hướng dẫn |
| 2 | 09/11 – 15/11/2026 | Thực hiện đề tài, GV hướng dẫn |
| 3 | 30/11 – 06/12/2026 | Thực hiện đề tài, GV hướng dẫn |
| 4 | 21/12 – 27/12/2026 | Hoàn thiện, viết và chỉnh sửa quyển báo cáo |
| — | 31/12/2026 | Nộp quyển báo cáo tại Văn phòng Khoa |

## Cài đặt & chạy

### Chạy cả hệ thống bằng Docker (một lệnh)

Người không có chuyên môn: xem [setup/HuongDan_CaiDat_ChayThu.docx](setup/HuongDan_CaiDat_ChayThu.docx), hướng dẫn từng bước từ cài Docker Desktop đến dùng thử từng vai, có ảnh màn hình.

Hướng dẫn đầy đủ cho phòng thi (máy thí sinh qua mạng LAN, sao lưu, xử lý sự cố): [setup/INSTALL.md](setup/INSTALL.md).

Chỉ cần Docker Desktop. MySQL, API và giao diện chạy trong ba container; API tự tạo bảng, tạo tài khoản admin đầu tiên và hai kỳ thi demo (A2 Key for Schools và B1 Preliminary for Schools). **Đây là bản demo: không dùng cho kỳ thi thật.** Kỳ thi thật dùng thêm `docker/docker-compose.prod.yml` (HTTPS, không có tài khoản demo), xem dưới và [setup/INSTALL.md](setup/INSTALL.md).

```bash
cp docker/.env.example docker/.env        # rồi đổi mật khẩu MySQL và BOOTSTRAP_ADMIN_* trong docker/.env
docker compose -f docker/docker-compose.yml --env-file docker/.env up -d --build
```

Mở http://localhost:8080 (thí sinh) và http://localhost:8080/staff (nhân sự trung tâm). Tài khoản demo (mục `Demo` của `src/backend/src/ExamPrep.Api/appsettings.Development.json`, chỉ dùng khi chạy thử):

| Vai trò | Địa chỉ | Tên đăng nhập | Mật khẩu |
|---|---|---|---|
| Admin | `/staff` | `hoanglong` | `123456` |
| Admin thứ hai (duyệt yêu cầu) | `/staff` | `admin2` | `123456` |
| Quản trị viên (cả bốn mảng) | `/staff` | `quantri` | `123456` |
| Giám khảo | `/staff` | `giamkhao` | `123456` |
| Giám thị | `/staff` | `giamthi` | `123456` |

Mỗi lần API khởi động, các tài khoản này được đặt lại đúng mật khẩu và tên ở trên. Kỳ thi demo chưa có thí sinh: đăng nhập `quantri` (hoặc admin), mở kỳ thi, bấm **Add candidates**, rồi **Login slips** để in tên đăng nhập và mật khẩu ngẫu nhiên của từng thí sinh; mã PIN của kỳ thi demo là `4821`.

Có hai kỳ thi demo: A2 Key for Schools và B1 Preliminary for Schools (Reading → Writing → Listening). Mỗi phần thi trộn từ hai đề gốc theo vị trí máy khi có đề thật trong `setup/exam-package/sources/`, nếu không thì dùng đề mẫu tự soạn.

Mỗi lần API khởi động (kể cả khi container tự chạy lại sau lỗi), hai kỳ thi demo bị xoá và tạo lại, cùng thí sinh và bài làm đã thêm vào chúng (`Demo:ResetOnStart`); chỉ những kỳ thi do bộ tạo demo tạo (cột `exams.is_demo`) bị xoá, kỳ thi tự tạo thì không bao giờ. Lỗi khi tạo demo chỉ được ghi vào nhật ký, API vẫn chạy.

Thí sinh thật vẫn nhận tên đăng nhập kiểu Cambridge và mật khẩu ngẫu nhiên in trên phiếu. Dừng bằng `docker compose -f docker/docker-compose.yml down` (dữ liệu vẫn giữ). MySQL chỉ mở trên `127.0.0.1` của máy chủ, máy khác trong LAN không nối được.

### Kỳ thi thật (Production, HTTPS)

```bash
# docker/.env: đặt BOOTSTRAP_ADMIN_USERNAME và BOOTSTRAP_ADMIN_PASSWORD (≥ 12 ký tự); chứng chỉ ở docker/certs/server.crt, server.key (không đưa lên Git)
docker compose -p examprep-prod -f docker/docker-compose.yml -f docker/docker-compose.prod.yml --env-file docker/.env up -d --build
```

Mở `https://<địa chỉ máy chủ>`. Không có kỳ thi demo hay tài khoản mẫu; cookie đăng nhập chỉ chạy qua HTTPS. Cách tạo chứng chỉ cho địa chỉ LAN, sao lưu và khôi phục (không dùng ống dẫn PowerShell): [setup/INSTALL.md](setup/INSTALL.md).

### Chạy từng phần để phát triển

Yêu cầu: .NET SDK 10, Node.js, Docker Desktop.

```bash
# 1. Cơ sở dữ liệu MySQL
cp docker/.env.example docker/.env        # rồi đổi mật khẩu trong docker/.env
docker compose -f docker/docker-compose.yml --env-file docker/.env up -d mysql

# 2. Chuỗi kết nối cho API (lưu bằng user-secrets, không nằm trong repo)
cd src/backend
dotnet user-secrets set "ConnectionStrings:ExamPrep" "server=localhost;port=3306;database=examprep;user=examprep;password=<MYSQL_PASSWORD>" --project src/ExamPrep.Api

# 3. Tạo bảng
ConnectionStrings__ExamPrep="server=localhost;port=3306;database=examprep;user=examprep;password=<MYSQL_PASSWORD>"   dotnet ef database update -p src/ExamPrep.Infrastructure -s src/ExamPrep.Api

# 4. Chạy API (kiểm tra tại http://localhost:<port>/health)
ASPNETCORE_ENVIRONMENT=Development dotnet run --project src/ExamPrep.Api

# 5. Kiểm thử (test CSDL cần tài khoản root để tạo database tạm)
EXAMPREP_TEST_MYSQL="server=localhost;port=3306;user=root;password=<MYSQL_ROOT_PASSWORD>" dotnet test
```

## Tiến độ

- [x] Đề cương chi tiết (v4)
- [x] Tài liệu tham khảo quy trình thi máy
- [x] Sơ đồ use case tổng quát, ERD
- [x] Khảo sát giao diện bài thi mẫu A2 Key for Schools
- [x] Cơ sở dữ liệu: 25 bảng lúc đó, nay 28 (EF Core + MySQL), migration, dữ liệu mẫu A2/B1, 16 test tích hợp
- [x] Đặc tả yêu cầu, sơ đồ trạng thái, sơ đồ tuần tự, đặc tả API; hướng dẫn cài đặt (`setup/INSTALL.md`)
- [x] Backend: đăng nhập nhân viên (admin, giám thị) và thí sinh (username/password + PIN phòng thi), phân quyền, đồng hồ server — 78 test
- [x] Nhập đề: định dạng gói đề (`setup/exam-package/FORMAT.md`), import có kiểm tra lỗi, đề mẫu A2 tự soạn — 116 test
- [x] Bộ chuyển đề PDF → gói đề cho Reading & Writing A2 (đề mẫu A2 2022: 32 câu, 12 hình, import được) — 35 test Python
- [x] Bộ chuyển đề Listening (mỗi part một file audio) và "Import from PDF" trong cổng nhân viên
- [x] Màn hình thí sinh A2 Reading & Writing kiểu Inspera (React + TS), kỳ thi demo — 21 test frontend
- [x] Đồng hồ server, tự lưu, hết giờ tự nộp; Listening phát một lần, kéo thả
- [x] Chấm tự động Reading Part 1–5 và Listening theo đáp án; API kết quả cho nhân viên — 182 test backend, 48 test frontend
- [x] Cổng nhân viên `/staff`: quản trị đề (import, xuất bản), kỳ thi (gắn đề, PIN, mật khẩu giám thị), thí sinh (dán từ Excel, username kiểu Cambridge, in phiếu), tài khoản giám thị và phân công; trang theo dõi của giám thị (tạm dừng, cộng giờ sự cố, Edit End Time, tua audio, thông báo) — 218 test backend, 60 test frontend
- [x] Màn hình thí sinh: menu Options (độ tương phản, cỡ chữ, ẩn giờ), highlight và ghi chú; F5 quay lại đúng bài
- [x] Chấm Writing cho giáo viên, tổng điểm cuối, xuất kết quả CSV mở bằng Excel
- [x] Rà soát bảo mật 13/10: khoá tài khoản khi sai mật khẩu/PIN liên tục, lưu khoá mã hoá, security header, xử lý lỗi an toàn — 231 test backend, 71 test frontend
- [x] Vai trò mới của Victory (16/10): quản trị viên theo mảng, giám khảo (chỉ giám khảo xem bài làm), hai admin duyệt chéo mọi thao tác xoá và thay đổi tài khoản, trang Approvals — 268 test backend, 82 test frontend
- [x] Cập nhật thời gian thực bằng SignalR: trang giám thị đổi trong ≤ 2 giây, lệnh tạm dừng đến máy thí sinh ngay — 274 test backend, 84 test frontend
- [x] Safe Exam Browser (kiểm tra Config Key trên mọi yêu cầu của thí sinh), cột cảnh báo cho giám thị (không dùng SEB, mất kết nối, đồng hồ máy lệch, làm trước khi giám thị báo bắt đầu); viết cả đề A2 trên web (đề trắng theo khung A2) và sửa đề nháp; đổi tên và logo trung tâm — 291 test backend, 88 test frontend
- [x] Trộn đề (Victory 20/10): đề gốc thứ hai A2 Key (công cụ `split_listening.py` tách file nghe theo part), `POST /api/admin/paper-mixes` sinh 4 đề từ 2 đề gốc theo từng part, phần thi chia đề theo số máy (khối 2×2), lượt làm bài giữ đề khi đổi máy — 350 test backend, 60 test bộ chuyển đề
- [x] Giao diện trộn đề trên cổng nhân viên (VE-67): Papers → "Mix two papers" và bảng đề trộn; form kỳ thi chọn bộ trộn cho từng phần thi và số máy mỗi hàng; sơ đồ phòng in được kèm mã đề; cột mã đề ở danh sách thí sinh, trang giám thị, bảng kết quả (cả file CSV) và trang chấm — 353 test backend, 91 test frontend
- [x] B1 Preliminary for Schools: khảo sát bài thi mẫu trên Inspera (`thesis/refs/inspera-ui-b1.md`); Reading đủ 6 part, thêm hai dạng kéo thả của B1 (ghép người với thẻ văn bản dài, kéo câu vào ô trống trong bài), đề mẫu B1 Reading tự soạn
- [x] Bộ chuyển đề PDF → gói đề cho B1 Preliminary (Reading, Writing, Listening; đáp án có từ tuỳ chọn), tách file nghe B1 theo part, "Import from PDF" nhận đề B1 — 69 test Python
- [x] B1 Listening 4 part: Part 2 mỗi câu một trang (cờ `questionPerPage` trên part), đề mẫu tự soạn có audio đọc máy
- [x] B1 Writing: Part 2 chọn 1 trong 2 câu ("Answering this question? Yes/No/Undecided"), giám khảo chỉ chấm câu được chọn, đề mẫu tự soạn
- [x] Kỳ thi B1 ba phần thi chạy đầu-cuối và trộn đề B1 (máy kề nhau khác đề), kiểm thử Playwright; kỳ thi demo B1
- [x] Triển khai HTTPS cho phòng thi thật: `docker/docker-compose.prod.yml` (Production, nginx 443, không demo), MySQL chỉ ở 127.0.0.1, API chạy bằng người dùng không phải root; sao lưu và khôi phục trong container
- [x] Test đầu-cuối Playwright (`npm run e2e`, stack Docker riêng cổng 8090): thí sinh đăng nhập + PIN + làm bài + tải lại trang; giám thị tạm dừng/cho làm tiếp và máy thí sinh nhận ngay; quản trị viên tạo đề trắng, gửi yêu cầu xoá, admin khác duyệt; giám thị End now → chấm tự động → giám khảo chấm Writing → điểm Final (chạy lại thì `down -v` stack trước)
- [x] Kiểm thử tải: 100 và 200 thí sinh đồng thời không lỗi (`setup/loadtest/`, kết quả trong `setup/loadtest/results/TONG_KET.md`); sửa kết nối SignalR bị cắt mỗi 12 giây và pool kết nối CSDL
- [x] Buổi thi thử theo `setup/mock-exam/KICH_BAN_THI_THU.md` (16 tình huống, từ 25/11 là 17), chạy tự động bằng trình duyệt (`npm run mock-exam`): mỗi vai một trình duyệt (2 quản trị viên, giám thị, giám khảo, 6 thí sinh A2 và 1 thí sinh B1), Listening chạy hết giờ thật. Tìm ra và đã sửa 4 lỗi: máy cũ không bị đăng xuất khi thí sinh đổi máy; End now đôi khi ghi lý do "hết giờ"; thông báo đã đọc bật lại khi sang phần thi sau; cột Audio vẫn đếm sau khi nộp bài. Lần chạy cuối ngày 26/10 đạt 16/16, ngày 07/11 đạt 16/16, ngày 25/11 đạt 17/17 (thêm nhật ký giám thị); biên bản, ảnh chụp và CSV trong `setup/mock-exam/results/`
- [x] Yêu cầu mới của Victory 29/10 (VE-70…73): trộn N đề gốc thành số đề tuỳ chọn (tối đa 3N), lọc và nhập đề theo A2/B1, đề trắng B1, mỗi người chỉ thấy phần mình làm, chia bài Writing ngẫu nhiên cho giám khảo và chấm ẩn danh theo mã bài
- [x] Rà soát toàn hệ thống 2–6/11/2026 (`.planning/2026-11-02-review/`, 8 nhóm sửa): tự lưu không mất bài, End all và End now chỉ rút ngắn, phát lại Listening, chấm Writing ẩn danh có lịch sử, vòng đời kỳ thi có khoá hàng, sửa đáp án của admin, phân quyền theo vai trò hiện tại, triển khai HTTPS và chỉ xoá kỳ thi demo do bộ tạo demo tạo ra
- [x] Hoàn thiện 25/11/2026: End now vẫn nhận câu trả lời trong 5 giây chờ tự lưu, đo độ dài file nghe (giới hạn tua), SEB cho kênh thời gian thực, nhật ký giám thị, trạng thái đã đọc thông báo lưu trên server, thang điểm Cambridge English Scale và điểm Speaking — 1500 test backend, 206 test frontend, 69 test bộ chuyển đề, 6 test đầu-cuối; thi thử 17/17; kiểm thử tải 200 thí sinh không lỗi máy chủ
- [x] 08/12/2026: logo riêng của Victory; máy chủ kiểm tra khóa SEB của kênh thời gian thực ở yêu cầu mở kênh (negotiate), thử với Safe Exam Browser 3.10.3 thật trên một máy (kết quả trong `setup/KIEM_THU_SEB.md`); chụp lại ảnh chương 4 của báo cáo (`thesis/doc/report-src/screenshots`) — 1501 test backend, 208 test frontend, 69 test bộ chuyển đề, 6 test đầu-cuối; thi thử 17/17
- [x] Quyển báo cáo (`thesis/doc/BaoCao_DoAnChuyenNganh_TranHoangLong.docx`, bản PDF trong `thesis/pdf/`): phần đầu, Mở đầu, Chương 1–5, phụ lục danh sách API và tóm tắt cài đặt, 53 tài liệu tham khảo IEEE
- [x] Báo cáo tiến độ tuần 1–10 (`progress-report/`)
- [x] Slide trình bày và video demo (`thesis/abs/`)
- [ ] Chỉnh sửa quyển báo cáo theo góp ý của GVHD (tuần 21–27/12), nộp link GitHub và nộp quyển ngày 31/12/2026

## Giấy phép

Mã nguồn, tài liệu và sơ đồ do tác giả viết được phát hành theo giấy phép MIT, xem tệp [LICENSE](LICENSE).

Giấy phép này không áp dụng cho các mẫu của Khoa lưu trong `thesis/refs/faculty-templates/`, vốn thuộc bản quyền của Khoa. Tài liệu thi máy của Cambridge University Press & Assessment và Inspera mà đồ án dựa vào không được đưa lên kho; danh sách ở `thesis/refs/cambridge-digital/README.md`. Kho mã nguồn không chứa đề thi của Cambridge hay của Trung tâm Anh ngữ Victory; các đề mẫu trong `setup/exam-package/samples/` do tác giả tự soạn.
