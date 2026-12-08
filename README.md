# Hệ thống thi tiếng Anh trên máy tính cho Trung tâm Anh ngữ Victory

[![.NET 10](https://img.shields.io/badge/.NET-10-512BD4)](https://dotnet.microsoft.com/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB)](https://react.dev/)
[![MySQL 8.4](https://img.shields.io/badge/MySQL-8.4-4479A1)](https://www.mysql.com/)
[![Giấy phép MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

Website tổ chức trọn một buổi thi tiếng Anh trên máy tại phòng máy của trung tâm, cho hai kỳ thi **A2 Key for Schools** và **B1 Preliminary for Schools**. Giao diện thí sinh, định dạng câu hỏi và các thao tác của giám thị được dựng lại theo kỳ thi máy của Cambridge (nền tảng Inspera), để học viên làm quen trước ngày thi thật và giám thị tập xử lý sự cố.

Đồ án chuyên ngành lớp DA23TTA, Khoa Công nghệ Thông tin, Trường Kỹ thuật và Công nghệ.

<p align="center">
  <img src="thesis/doc/report-src/img/ts-lam-bai.png" width="49%" alt="Màn hình làm bài A2 Reading & Writing">
  <img src="thesis/doc/report-src/img/gt-tam-dung-ca-phong.png" width="49%" alt="Trang theo dõi phòng thi của giám thị">
</p>

> Hệ thống không kết nối với Cambridge hay Inspera. Kho mã nguồn không chứa đề thi của Cambridge hay của trung tâm; các đề mẫu trong `setup/exam-package/samples/` do tác giả tự soạn.

## Tính năng

### Thí sinh

- Đăng nhập bằng tên và mật khẩu in trên phiếu, rồi nhập mã PIN giám thị đọc, đúng các bước của Exam Day Booklet.
- Sáu kiểu câu hỏi: chọn đáp án, chọn hình, chọn từ trong ô trống, gõ từ vào ô trống, kéo thả, viết bài có đếm từ.
- Listening phát liền một lượt như bài thi thật; chỉnh âm lượng, không tua được.
- Đổi độ tương phản, cỡ chữ, ẩn đồng hồ, tô sáng và ghi chú trên đề.
- Câu trả lời tự lưu; mất mạng, tải lại trang hay đổi máy đều không mất bài.

### Giám thị

- Trang theo dõi cả phòng cập nhật tức thì qua SignalR: trực tuyến hay mất kết nối, số phút còn lại, số câu đã làm, cảnh báo.
- Tạm dừng, cho làm tiếp, cộng giờ sự cố, sửa giờ kết thúc (*End now*, *End at*, *End in*), tua lại phần nghe, gửi thông báo, cho một người, nhiều người hoặc cả phòng.
- Kết thúc cả bài thi và hoàn tác bằng *Use test end time*; mọi thao tác được ghi vào nhật ký, tải được dạng CSV.
- Đồng hồ do máy chủ tính: máy thí sinh tắt giữa giờ vẫn được nộp bài đúng giờ.

### Đề thi

- Nhập đề từ tệp PDF của Cambridge cho cả năm phần thi A2 và B1, nhập gói đề, hoặc soạn đề trắng ngay trên web.
- Trộn 2 đến 6 đề gốc theo từng part thành nhiều mã đề và chia theo vị trí máy, để hai máy kề nhau (ngang, dọc, chéo) không bao giờ cùng mã đề.
- Sửa đáp án của đề đã xuất bản; các bài đã chấm được chấm lại và mỗi lần sửa được ghi nhật ký.

### Chấm điểm

- Reading và Listening chấm tự động theo đáp án khi phần thi kết thúc.
- Bài Writing được chia ngẫu nhiên, đều cho các giám khảo; giám khảo chỉ thấy mã bài, không thấy tên thí sinh.
- Bảng điểm quy đổi theo thang Cambridge English Scale (bảng quy đổi cho đề luyện tập), kèm điểm Speaking do quản trị viên nhập, xếp loại và bậc CEFR; xuất CSV mở bằng Excel.

### Phân quyền và an toàn

- Năm vai trò: quản trị viên, quản trị viên theo mảng (đề, kỳ thi, thí sinh, trung tâm), giám khảo, giám thị, thí sinh; mỗi người chỉ thấy phần việc của mình.
- Xoá dữ liệu và thay đổi tài khoản phải được một quản trị viên khác duyệt.
- Kiểm tra khóa cấu hình của Safe Exam Browser trên mọi yêu cầu của thí sinh; đã thử với SEB 3.10.3 thật ([kết quả](setup/KIEM_THU_SEB.md)).
- Khoá tài khoản khi sai mật khẩu hoặc PIN nhiều lần, cookie HttpOnly, các tiêu đề bảo mật, bản thi thật chạy qua HTTPS.

## Bài thi hỗ trợ

| Bài thi | Các phần thi trên máy, theo thứ tự |
|---|---|
| A2 Key for Schools | Reading & Writing (60 phút), Listening (khoảng 30 phút) |
| B1 Preliminary for Schools | Reading (45 phút), Writing (45 phút), Listening (khoảng 30 phút) |

Loại bài thi và danh sách phần thi là dữ liệu, không viết cứng trong mã, nên B1 dùng chung bộ máy với A2. Speaking thi trực tiếp với giám khảo nên không làm trên hệ thống. IELTS sẽ được làm tiếp trong đồ án tốt nghiệp.

## Công nghệ

| Thành phần | Công nghệ |
|---|---|
| Máy chủ | C#, ASP.NET Core Web API trên .NET 10, SignalR |
| Cơ sở dữ liệu | MySQL 8.4, Entity Framework Core 10 (28 bảng) |
| Giao diện | React 19, TypeScript, Vite |
| Chuyển đề PDF | Python, PyMuPDF |
| Kiểm thử | xUnit v3, Vitest, pytest, Playwright |
| Triển khai | Docker Compose, nginx |
| Trình duyệt khóa | Safe Exam Browser (Windows) |

## Chạy thử nhanh

Chỉ cần [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
git clone https://github.com/trhlow/cambridge-exam-prep.git
cd cambridge-exam-prep
cp docker/.env.example docker/.env      # đổi các mật khẩu MySQL trong docker/.env
docker compose -f docker/docker-compose.yml --env-file docker/.env up -d --build
```

Lần dựng đầu tiên mất khoảng 10 đến 20 phút, tuỳ máy và tốc độ mạng. Sau đó mở:

- http://localhost:8080 cho thí sinh
- http://localhost:8080/staff cho nhân sự của trung tâm

Bản chạy thử tự tạo hai kỳ thi demo (A2 và B1, mã PIN `4821`) và các tài khoản dưới đây. Đây là bản demo, mật khẩu công khai, không dùng cho kỳ thi thật.

| Vai trò | Tên đăng nhập | Mật khẩu |
|---|---|---|
| Quản trị viên | `hoanglong` | `123456` |
| Quản trị viên thứ hai (duyệt yêu cầu) | `admin2` | `123456` |
| Quản trị viên theo mảng (cả bốn mảng) | `quantri` | `123456` |
| Giám khảo | `giamkhao` | `123456` |
| Giám thị | `giamthi` | `123456` |

Kỳ thi demo chưa có thí sinh. Đăng nhập `quantri`, mở kỳ thi, bấm **Add candidates** và dán một dòng như `0001,Trần,Hoàng Long,0,1` (số báo danh, họ, tên, phần trăm thêm giờ, số máy), rồi bấm **Print login slips** để lấy tên đăng nhập và mật khẩu của thí sinh.

Mỗi lần máy chủ khởi động, hai kỳ thi demo được tạo lại từ đầu và các tài khoản trên được đặt lại đúng mật khẩu. Kỳ thi do người dùng tự tạo không bị đụng tới.

Người chưa quen công nghệ thông tin có thể làm theo [hướng dẫn cài đặt và chạy thử](setup/HuongDan_CaiDat_ChayThu.docx) (Word, có ảnh từng bước).

## Triển khai cho kỳ thi thật

Bản thi thật chạy chế độ Production qua HTTPS, không có kỳ thi demo hay tài khoản mẫu.

```bash
# docker/.env: đặt BOOTSTRAP_ADMIN_USERNAME và BOOTSTRAP_ADMIN_PASSWORD (ít nhất 12 ký tự)
# docker/certs/server.crt và server.key: chứng chỉ cho địa chỉ của máy chủ (không đưa lên Git)
docker compose -p examprep-prod -f docker/docker-compose.yml -f docker/docker-compose.prod.yml --env-file docker/.env up -d --build
```

Hướng dẫn đầy đủ (máy thí sinh trong mạng LAN, tạo chứng chỉ, Safe Exam Browser, sao lưu và khôi phục, xử lý sự cố) nằm trong [setup/INSTALL.md](setup/INSTALL.md). Phòng máy không cài được Docker hoặc không có quyền quản trị: xem [setup/HUONG_DAN_PHONG_MAY.md](setup/HUONG_DAN_PHONG_MAY.md) và [setup/HUONG_DAN_CAI_TU_XA.md](setup/HUONG_DAN_CAI_TU_XA.md).

## Phát triển

Cần .NET SDK 10, Node.js 22 và Docker Desktop.

```bash
# Cơ sở dữ liệu
docker compose -f docker/docker-compose.yml --env-file docker/.env up -d mysql

# Máy chủ: lưu chuỗi kết nối bằng user-secrets, tạo bảng, rồi chạy ở http://localhost:5180
cd src/backend
dotnet user-secrets set "ConnectionStrings:ExamPrep" "server=localhost;port=3306;database=examprep;user=examprep;password=<MYSQL_PASSWORD>" --project src/ExamPrep.Api
ConnectionStrings__ExamPrep="server=localhost;port=3306;database=examprep;user=examprep;password=<MYSQL_PASSWORD>" dotnet ef database update -p src/ExamPrep.Infrastructure -s src/ExamPrep.Api
ASPNETCORE_ENVIRONMENT=Development dotnet run --project src/ExamPrep.Api

# Giao diện: http://localhost:5173 (chuyển /api sang máy chủ)
cd src/frontend
npm install
npm run dev
```

Ở chế độ Development, máy chủ tự tạo các tài khoản và kỳ thi demo như bản Docker. Thay đổi lược đồ thì thêm migration: `dotnet ef migrations add <Tên> -p src/ExamPrep.Infrastructure -s src/ExamPrep.Api -o Persistence/Migrations`.

## Kiểm thử

| Bộ kiểm thử | Lệnh | Số kiểm thử (08/12/2026) |
|---|---|---|
| Máy chủ (xUnit, chạy trên MySQL thật) | `EXAMPREP_TEST_MYSQL="server=localhost;port=3306;user=root;password=<...>" dotnet test` | 1501 |
| Giao diện (Vitest) | `npm test` | 208 |
| Bộ chuyển đề (pytest) | `cd setup/exam-package && python -I -m pytest tests` | 69 |
| Đầu-cuối (Playwright, cụm Docker riêng ở cổng 8090) | `npm run e2e` | 6 |

Ngoài ra còn hai phép thử ở mức cả hệ thống:

- Buổi thi thử tự động (`npm run mock-exam`): 11 trình duyệt đóng vai hai quản trị viên, giám thị, giám khảo và bảy thí sinh, chạy 17 tình huống theo [kịch bản](setup/mock-exam/KICH_BAN_THI_THU.md), phần nghe chạy đủ 30 phút. Lần chạy ngày 08/12/2026 đạt 17/17; biên bản và ảnh chụp trong `setup/mock-exam/results/`.
- Kiểm thử tải (`setup/loadtest/`): 200 thí sinh làm bài đồng thời không có lỗi máy chủ; thời gian lưu câu trả lời và thời gian lệnh của giám thị đến màn hình thí sinh đều dưới 0,2 giây ([tổng kết](setup/loadtest/results/TONG_KET.md)).

## Cấu trúc thư mục

```
├── src/
│   ├── backend/          ASP.NET Core: Domain, Infrastructure (EF Core), Api, Tests
│   └── frontend/         React: màn hình thí sinh, cổng nhân viên; e2e và thi thử bằng Playwright
├── docker/               Docker Compose cho bản demo, bản thi thật và cụm kiểm thử
├── setup/                Hướng dẫn cài đặt, bộ chuyển đề và đề mẫu, kịch bản thi thử, kiểm thử tải
├── thesis/               Tài liệu đồ án
│   ├── doc/              Đề cương, đặc tả, quyển báo cáo (.docx) và nội dung nguồn của báo cáo
│   ├── pdf/              Quyển báo cáo dạng PDF
│   ├── abs/              Slide trình bày và video demo
│   ├── diagrams/         Sơ đồ draw.io: use case, ERD, trạng thái, tuần tự
│   └── refs/             Tài liệu tham khảo và ghi chép giao diện bài thi mẫu
└── progress-report/      Báo cáo tiến độ hằng tuần
```

## Thiết kế

Sơ đồ use case tổng quát:

![Sơ đồ use case](thesis/diagrams/use-case.drawio.png)

28 bảng của cơ sở dữ liệu chia bốn nhóm: nội dung đề thi, kỳ thi, làm bài và giám sát, tài khoản. Ràng buộc CHECK giữ mọi trạng thái hợp lệ, và bài làm không bao giờ bị xoá dây chuyền.

![Sơ đồ quan hệ giữa các nhóm bảng](thesis/diagrams/erd.drawio.png)

Các sơ đồ khác: [ERD đầy đủ](thesis/diagrams/erd-full.drawio.png), [nội dung đề thi](thesis/diagrams/erd-content.drawio.png), [kỳ thi và thí sinh](thesis/diagrams/erd-exams.drawio.png), [làm bài và chấm điểm](thesis/diagrams/erd-delivery.drawio.png), [tài khoản](thesis/diagrams/erd-accounts.drawio.png), [trạng thái lượt làm bài](thesis/diagrams/attempt-state.drawio.png), tuần tự [thí sinh đăng nhập](thesis/diagrams/seq-candidate-login.drawio.png), [giám thị tạm dừng](thesis/diagrams/seq-invigilator-pause.drawio.png), [duyệt chéo](thesis/diagrams/seq-approval.drawio.png). Tệp `.drawio.png` có nhúng sơ đồ, mở bằng [draw.io](https://www.drawio.com/) là sửa được.

## Tài liệu

| Tài liệu | Tệp |
|---|---|
| Quyển báo cáo | [Word](thesis/doc/BaoCao_DoAnChuyenNganh_TranHoangLong.docx), [PDF](thesis/pdf/BaoCao_DoAnChuyenNganh_TranHoangLong.pdf) |
| Đặc tả yêu cầu | [thesis/doc](thesis/doc/DacTaYeuCau_HeThongThiVictory_TranHoangLong.docx) |
| Đặc tả thiết kế và API | [thesis/doc](thesis/doc/DacTaThietKe_API_HeThongThiVictory_TranHoangLong.docx) |
| Định dạng gói đề | [setup/exam-package/FORMAT.md](setup/exam-package/FORMAT.md) |
| Ghi chép giao diện bài thi mẫu | [A2 Key](thesis/refs/inspera-ui-a2.md), [B1 Preliminary](thesis/refs/inspera-ui-b1.md) |
| Slide và video demo | [thesis/abs](thesis/abs) |
| Báo cáo tiến độ tuần 1 đến 10 | [progress-report](progress-report) |

Quyển báo cáo được dựng từ `thesis/doc/report-src/noidung.md` trên mẫu của Khoa bằng `python -I thesis/doc/report-src/build_report.py`, sau đó `update_fields.ps1` cho Word cập nhật mục lục và số hình, bảng.

## Trạng thái

Hệ thống đã hoàn thành cho A2 Key for Schools và B1 Preliminary for Schools. Việc còn lại là chỉnh quyển báo cáo theo góp ý của giảng viên hướng dẫn (tuần 21 đến 27/12/2026) và nộp quyển ngày 31/12/2026.

| Tuần làm việc với giảng viên | Thời gian |
|---|---|
| 1 | 19/10 đến 25/10/2026 |
| 2 | 09/11 đến 15/11/2026 |
| 3 | 30/11 đến 06/12/2026 |
| 4 (hoàn thiện báo cáo) | 21/12 đến 27/12/2026 |
| Nộp quyển báo cáo | 31/12/2026 |

## Tác giả

| | |
|---|---|
| Sinh viên | Trần Hoàng Long, MSSV 110123025, lớp DA23TTA |
| Email | thlong190705@gmail.com |
| Điện thoại | 0342478051 |
| Giảng viên hướng dẫn | ThS. Nhan Minh Phúc |

## Giấy phép

Mã nguồn, tài liệu và sơ đồ do tác giả viết được phát hành theo [giấy phép MIT](LICENSE).

Giấy phép này không áp dụng cho các mẫu của Khoa trong `thesis/refs/faculty-templates/`. Tài liệu thi máy của Cambridge University Press & Assessment và Inspera mà đồ án dựa vào không được đưa lên kho; danh sách ở [thesis/refs/cambridge-digital/README.md](thesis/refs/cambridge-digital/README.md).
