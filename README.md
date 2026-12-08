<a id="readme-top"></a>

<div align="center">
  <img src="src/frontend/src/assets/victory-logo.png" alt="Victory English Centre" width="200">

  <h1>Hệ thống thi tiếng Anh trên máy tính</h1>

  <p>
    Tổ chức trọn một buổi thi A2 Key và B1 Preliminary for Schools tại phòng máy của Trung tâm Anh ngữ Victory,<br>
    với giao diện và quy trình giám sát dựng lại theo kỳ thi máy của Cambridge.
  </p>

  <p>
    <a href="#chạy-thử-nhanh"><strong>Chạy thử</strong></a>
    &middot;
    <a href="thesis/abs/VideoDemo_TranHoangLong.mp4">Video demo</a>
    &middot;
    <a href="thesis/pdf/BaoCao_DoAnChuyenNganh_TranHoangLong.pdf">Báo cáo (PDF)</a>
    &middot;
    <a href="setup/HuongDan_CaiDat_ChayThu.docx">Hướng dẫn cài đặt</a>
    &middot;
    <a href="https://github.com/trhlow/cambridge-exam-prep/issues">Báo lỗi</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white" alt=".NET 10">
    <img src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" alt="React 19">
    <img src="https://img.shields.io/badge/MySQL-8.4-4479A1?logo=mysql&logoColor=white" alt="MySQL 8.4">
    <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose">
    <img src="https://img.shields.io/badge/tests-1784%20passed-2EA043" alt="1784 kiểm thử đạt">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="Giấy phép MIT"></a>
  </p>
</div>

<details>
  <summary><strong>Mục lục</strong></summary>

1. [Giới thiệu](#giới-thiệu)
2. [Ảnh chụp màn hình](#ảnh-chụp-màn-hình)
3. [Tính năng](#tính-năng)
4. [Kiến trúc và công nghệ](#kiến-trúc-và-công-nghệ)
5. [Chạy thử nhanh](#chạy-thử-nhanh)
6. [Dùng thử một buổi thi](#dùng-thử-một-buổi-thi)
7. [Triển khai cho kỳ thi thật](#triển-khai-cho-kỳ-thi-thật)
8. [Phát triển và kiểm thử](#phát-triển-và-kiểm-thử)
9. [Cấu trúc thư mục](#cấu-trúc-thư-mục)
10. [Tài liệu và thiết kế](#tài-liệu-và-thiết-kế)
11. [Lộ trình](#lộ-trình)
12. [Góp ý](#góp-ý)
13. [Giấy phép](#giấy-phép)
14. [Tác giả](#tác-giả)
15. [Lời cảm ơn](#lời-cảm-ơn)

</details>

## Giới thiệu

Từ A2 Key đến C2 Proficiency, các kỳ thi Cambridge đều đã có hình thức thi trên máy. Thí sinh làm Reading, Writing và Listening trên máy tính, còn giám thị theo dõi cả phòng và xử lý sự cố qua một cổng quản lý. Buổi tập huấn chính thức cho giám thị chỉ kéo dài khoảng 20 phút mỗi phần, và tài khoản thí sinh ảo chỉ dùng được một lần.

Hệ thống này cho Trung tâm Anh ngữ Victory tự tổ chức thi thử tại phòng máy, bằng đề của trung tâm:

- học viên làm quen giao diện thi máy trước ngày thi thật;
- giám thị tập các thao tác tạm dừng, cộng giờ, sửa giờ kết thúc, tua lại phần nghe;
- trung tâm kiểm tra phòng máy, chấm điểm và quy đổi theo thang Cambridge English Scale.

| Bài thi | Các phần thi trên máy, theo thứ tự |
|---|---|
| A2 Key for Schools | Reading & Writing (60 phút), Listening (khoảng 30 phút) |
| B1 Preliminary for Schools | Reading (45 phút), Writing (45 phút), Listening (khoảng 30 phút) |

Đây là đồ án chuyên ngành lớp DA23TTA, Khoa Công nghệ Thông tin, Trường Kỹ thuật và Công nghệ.

> [!NOTE]
> Hệ thống không kết nối với Cambridge hay Inspera. Kho mã nguồn không chứa đề thi của Cambridge hay của trung tâm; các đề mẫu trong `setup/exam-package/samples/` do tác giả tự soạn.

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Ảnh chụp màn hình

<table>
  <tr>
    <td width="50%"><img src="thesis/doc/report-src/img/ts-lam-bai.png" alt="Màn hình làm bài A2 Reading & Writing"></td>
    <td width="50%"><img src="thesis/doc/report-src/img/gt-tam-dung-ca-phong.png" alt="Trang theo dõi phòng thi sau khi tạm dừng cả phòng"></td>
  </tr>
  <tr>
    <td align="center">Thí sinh làm bài A2 Reading & Writing</td>
    <td align="center">Giám thị tạm dừng cả phòng</td>
  </tr>
  <tr>
    <td><img src="thesis/doc/report-src/img/ts-listening.png" alt="Phần Listening sau khi giám thị tua lại bản ghi"></td>
    <td><img src="thesis/doc/report-src/img/ad-thang-diem.png" alt="Bảng điểm theo thang Cambridge English Scale"></td>
  </tr>
  <tr>
    <td align="center">Listening sau khi giám thị tua lại bản ghi</td>
    <td align="center">Bảng điểm theo thang Cambridge English Scale</td>
  </tr>
</table>

Mọi ảnh dùng đề mẫu tự soạn. Thêm ảnh trong [chương 4 của báo cáo](thesis/pdf/BaoCao_DoAnChuyenNganh_TranHoangLong.pdf) và [video demo](thesis/abs/VideoDemo_TranHoangLong.mp4).

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Tính năng

### Thí sinh

- Đăng nhập bằng tên và mật khẩu in trên phiếu, rồi nhập mã PIN giám thị đọc, đúng các bước của Exam Day Booklet.
- Sáu kiểu câu hỏi: chọn đáp án, chọn hình, chọn từ trong ô trống, gõ từ vào ô trống, kéo thả, viết bài có đếm từ.
- Listening phát liền một lượt như bài thi thật, có chỉnh âm lượng, không tua được.
- Đổi độ tương phản, cỡ chữ, ẩn đồng hồ, tô sáng và ghi chú trên đề.
- Câu trả lời tự lưu; mất mạng, tải lại trang hay đổi máy đều không mất bài.

### Giám thị

- Trang theo dõi cả phòng cập nhật tức thì qua SignalR: trực tuyến hay mất kết nối, số phút còn lại, số câu đã làm, cảnh báo.
- Tạm dừng, cho làm tiếp, cộng giờ sự cố, sửa giờ kết thúc (*End now*, *End at*, *End in*), tua lại phần nghe, gửi thông báo, cho một người, nhiều người hoặc cả phòng.
- Kết thúc cả bài thi và hoàn tác bằng *Use test end time*; mọi thao tác được ghi nhật ký, tải được dạng CSV.
- Đồng hồ do máy chủ tính, nên máy thí sinh tắt giữa giờ vẫn được nộp bài đúng giờ.

### Đề thi

- Nhập đề từ tệp PDF của Cambridge cho cả năm phần thi A2 và B1, nhập gói đề, hoặc soạn đề trắng ngay trên web.
- Trộn 2 đến 6 đề gốc theo từng part thành nhiều mã đề, chia theo vị trí máy để hai máy kề nhau (ngang, dọc, chéo) không bao giờ cùng mã đề.
- Sửa đáp án của đề đã xuất bản; các bài đã chấm được chấm lại và mỗi lần sửa được ghi nhật ký.

### Chấm điểm

- Reading và Listening chấm tự động theo đáp án khi phần thi kết thúc.
- Bài Writing được chia ngẫu nhiên, đều cho các giám khảo; giám khảo chỉ thấy mã bài, không thấy tên thí sinh.
- Bảng điểm quy đổi theo thang Cambridge English Scale, kèm điểm Speaking do quản trị viên nhập, xếp loại và bậc CEFR; xuất CSV mở bằng Excel.

### Phân quyền và an toàn

- Năm vai trò: quản trị viên, quản trị viên theo mảng (đề, kỳ thi, thí sinh, trung tâm), giám khảo, giám thị, thí sinh; mỗi người chỉ thấy phần việc của mình.
- Xoá dữ liệu và thay đổi tài khoản phải được một quản trị viên khác duyệt.
- Kiểm tra khóa cấu hình của Safe Exam Browser trên mọi yêu cầu của thí sinh; đã thử với SEB 3.10.3 thật ([kết quả](setup/KIEM_THU_SEB.md)).
- Khoá tài khoản khi sai mật khẩu hoặc PIN nhiều lần, cookie HttpOnly, các tiêu đề bảo mật, bản thi thật chạy qua HTTPS.

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Kiến trúc và công nghệ

```mermaid
flowchart LR
    C["Máy thí sinh<br/>Safe Exam Browser"] -->|HTTPS, SignalR| N
    S["Máy giám thị<br/>và nhân sự"] -->|HTTPS, SignalR| N
    N["nginx<br/>giao diện React"] -->|/api, /hubs| A
    A["ASP.NET Core API<br/>REST, hub SignalR,<br/>nộp bài hết giờ, chấm tự động"] --> D[("MySQL 8.4<br/>28 bảng")]
    A -->|nhập đề từ PDF| P["Bộ chuyển đề<br/>Python, PyMuPDF"]
```

| Thành phần | Công nghệ |
|---|---|
| Máy chủ | C#, ASP.NET Core Web API trên .NET 10, SignalR |
| Cơ sở dữ liệu | MySQL 8.4, Entity Framework Core 10 |
| Giao diện | React 19, TypeScript, Vite |
| Chuyển đề PDF | Python, PyMuPDF |
| Kiểm thử | xUnit v3, Vitest, pytest, Playwright |
| Triển khai | Docker Compose, nginx |
| Trình duyệt khóa | Safe Exam Browser (Windows) |

Loại bài thi và danh sách phần thi là dữ liệu chứ không viết cứng trong mã, nên B1 dùng chung bộ máy với A2. Đồng hồ tính theo các đại lượng tương đối (thời lượng, thời gian tạm dừng, giờ cộng thêm, phần điều chỉnh của giám thị), để các thao tác chồng lên nhau vẫn cho giờ kết thúc đúng.

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Chạy thử nhanh

### Yêu cầu

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) trên Windows 10/11 64 bit hoặc Linux, RAM từ 8 GB, ổ đĩa còn trống 15 GB
- Git, hoặc tải tệp ZIP của kho mã nguồn

### Cài đặt

1. Lấy mã nguồn:
   ```bash
   git clone https://github.com/trhlow/cambridge-exam-prep.git
   cd cambridge-exam-prep
   ```
2. Tạo tệp cấu hình rồi đổi các mật khẩu MySQL trong `docker/.env`:
   ```bash
   cp docker/.env.example docker/.env
   ```
3. Dựng và chạy (lần đầu mất khoảng 10 đến 20 phút, tuỳ máy và tốc độ mạng):
   ```bash
   docker compose -f docker/docker-compose.yml --env-file docker/.env up -d --build
   ```
4. Mở http://localhost:8080/health. Trang hiện `Healthy` là hệ thống đã sẵn sàng:
   - http://localhost:8080 cho thí sinh
   - http://localhost:8080/staff cho nhân sự của trung tâm

### Tài khoản demo

| Vai trò | Tên đăng nhập | Mật khẩu |
|---|---|---|
| Quản trị viên | `hoanglong` | `123456` |
| Quản trị viên thứ hai (duyệt yêu cầu) | `admin2` | `123456` |
| Quản trị viên theo mảng (cả bốn mảng) | `quantri` | `123456` |
| Giám khảo | `giamkhao` | `123456` |
| Giám thị | `giamthi` | `123456` |

Bản chạy thử tự tạo hai kỳ thi demo (A2 và B1, mã PIN `4821`). Mỗi lần máy chủ khởi động, hai kỳ thi này được tạo lại từ đầu và các tài khoản trên được đặt lại đúng mật khẩu; kỳ thi do người dùng tự tạo không bị đụng tới.

> [!WARNING]
> Mật khẩu demo được công khai. Không dùng bản chạy thử cho kỳ thi thật; xem [Triển khai cho kỳ thi thật](#triển-khai-cho-kỳ-thi-thật).

Người chưa quen công nghệ thông tin có thể làm theo [hướng dẫn cài đặt và chạy thử](setup/HuongDan_CaiDat_ChayThu.docx) (Word, có ảnh từng bước).

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Dùng thử một buổi thi

Mở hai cửa sổ trình duyệt: cửa sổ thường cho thí sinh, cửa sổ ẩn danh (`Ctrl + Shift + N`) cho nhân sự.

1. **Thêm thí sinh.** Ở cửa sổ ẩn danh, đăng nhập `quantri`, mở kỳ thi *Victory demo – A2 Key for Schools*, bấm **Add candidates**, dán dòng `0001,Trần,Hoàng Long,0,1` (số báo danh, họ, tên, phần trăm thêm giờ, số máy), bấm **Add 1**, rồi **Print login slips** để lấy tên đăng nhập và mật khẩu.
2. **Thí sinh vào thi.** Ở cửa sổ thường, đăng nhập bằng thông tin trên phiếu, nhập PIN `4821`, làm bước kiểm tra sẵn sàng, rồi mở Reading & Writing.
3. **Giám thị theo dõi.** Đăng xuất, đăng nhập `giamthi`, mở phần Reading & Writing của kỳ thi. Chọn thí sinh, bấm **Pause**: màn hình thí sinh dừng ngay. Bấm **Resume**, rồi **Edit end time** → **End now** để kết thúc phần thi.
4. **Giám khảo chấm Writing.** Đăng nhập `giamkhao`, mở bài theo mã, chấm câu 31 và 32.
5. **Xem kết quả.** Đăng nhập `hoanglong`, mở kỳ thi, bấm **Results** để xem bảng điểm và tải tệp CSV.

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Triển khai cho kỳ thi thật

Bản thi thật chạy chế độ Production qua HTTPS, không có kỳ thi demo hay tài khoản mẫu.

```bash
# docker/.env: đặt BOOTSTRAP_ADMIN_USERNAME và BOOTSTRAP_ADMIN_PASSWORD (ít nhất 12 ký tự)
# docker/certs/server.crt và server.key: chứng chỉ cho địa chỉ của máy chủ (không đưa lên Git)
docker compose -p examprep-prod -f docker/docker-compose.yml -f docker/docker-compose.prod.yml --env-file docker/.env up -d --build
```

| Hướng dẫn | Nội dung |
|---|---|
| [setup/INSTALL.md](setup/INSTALL.md) | Máy thí sinh trong mạng LAN, tạo chứng chỉ, Safe Exam Browser, sao lưu và khôi phục, xử lý sự cố |
| [setup/KIEM_THU_SEB.md](setup/KIEM_THU_SEB.md) | Kịch bản thử Safe Exam Browser trên phòng máy trước ngày thi |
| [setup/HUONG_DAN_PHONG_MAY.md](setup/HUONG_DAN_PHONG_MAY.md) | Chạy trên phòng máy không cài được Docker, không có quyền quản trị |
| [setup/HUONG_DAN_CAI_TU_XA.md](setup/HUONG_DAN_CAI_TU_XA.md) | Cài máy chủ từ xa qua UltraViewer |

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Phát triển và kiểm thử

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

Thay đổi lược đồ thì thêm migration: `dotnet ef migrations add <Tên> -p src/ExamPrep.Infrastructure -s src/ExamPrep.Api -o Persistence/Migrations`.

| Bộ kiểm thử | Lệnh | Số kiểm thử đạt (08/12/2026) |
|---|---|---|
| Máy chủ (xUnit, chạy trên MySQL thật) | `EXAMPREP_TEST_MYSQL="server=localhost;port=3306;user=root;password=<...>" dotnet test` | 1501 |
| Giao diện (Vitest) | `npm test` | 208 |
| Bộ chuyển đề (pytest) | `cd setup/exam-package && python -I -m pytest tests` | 69 |
| Đầu-cuối (Playwright, cụm Docker riêng ở cổng 8090) | `npm run e2e` | 6 |

Hai phép thử ở mức cả hệ thống:

- Buổi thi thử tự động (`npm run mock-exam`): 11 trình duyệt đóng vai hai quản trị viên, giám thị, giám khảo và bảy thí sinh, chạy 17 tình huống theo [kịch bản](setup/mock-exam/KICH_BAN_THI_THU.md), phần nghe chạy đủ 30 phút. Lần chạy ngày 08/12/2026 đạt 17/17; biên bản và ảnh chụp trong `setup/mock-exam/results/`.
- Kiểm thử tải (`setup/loadtest/`): 200 thí sinh làm bài đồng thời không có lỗi máy chủ; thời gian lưu câu trả lời và thời gian lệnh của giám thị đến màn hình thí sinh đều dưới 0,2 giây ([tổng kết](setup/loadtest/results/TONG_KET.md)).

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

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

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Tài liệu và thiết kế

| Tài liệu | Tệp |
|---|---|
| Quyển báo cáo | [Word](thesis/doc/BaoCao_DoAnChuyenNganh_TranHoangLong.docx), [PDF](thesis/pdf/BaoCao_DoAnChuyenNganh_TranHoangLong.pdf) |
| Đặc tả yêu cầu | [DacTaYeuCau_HeThongThiVictory_TranHoangLong.docx](thesis/doc/DacTaYeuCau_HeThongThiVictory_TranHoangLong.docx) |
| Đặc tả thiết kế và API | [DacTaThietKe_API_HeThongThiVictory_TranHoangLong.docx](thesis/doc/DacTaThietKe_API_HeThongThiVictory_TranHoangLong.docx) |
| Định dạng gói đề | [setup/exam-package/FORMAT.md](setup/exam-package/FORMAT.md) |
| Ghi chép giao diện bài thi mẫu | [A2 Key](thesis/refs/inspera-ui-a2.md), [B1 Preliminary](thesis/refs/inspera-ui-b1.md) |
| Slide và video demo | [thesis/abs](thesis/abs) |
| Báo cáo tiến độ tuần 1 đến 10 | [progress-report](progress-report) |

Quyển báo cáo được dựng từ `thesis/doc/report-src/noidung.md` trên mẫu của Khoa bằng `python -I thesis/doc/report-src/build_report.py`, sau đó `update_fields.ps1` cho Word cập nhật mục lục và số hình, bảng. Ảnh chụp của báo cáo và hướng dẫn cài đặt chụp lại được bằng các script trong `thesis/doc/report-src/screenshots/`.

<details>
  <summary><strong>Sơ đồ use case và cơ sở dữ liệu</strong></summary>

<br>

![Sơ đồ use case](thesis/diagrams/use-case.drawio.png)

28 bảng chia bốn nhóm: nội dung đề thi, kỳ thi, làm bài và giám sát, tài khoản. Ràng buộc CHECK giữ mọi trạng thái hợp lệ, và bài làm không bao giờ bị xoá dây chuyền.

![Sơ đồ quan hệ giữa các nhóm bảng](thesis/diagrams/erd.drawio.png)

Các sơ đồ khác: [ERD đầy đủ](thesis/diagrams/erd-full.drawio.png), [nội dung đề thi](thesis/diagrams/erd-content.drawio.png), [kỳ thi và thí sinh](thesis/diagrams/erd-exams.drawio.png), [làm bài và chấm điểm](thesis/diagrams/erd-delivery.drawio.png), [tài khoản](thesis/diagrams/erd-accounts.drawio.png), [trạng thái lượt làm bài](thesis/diagrams/attempt-state.drawio.png), tuần tự [thí sinh đăng nhập](thesis/diagrams/seq-candidate-login.drawio.png), [giám thị tạm dừng](thesis/diagrams/seq-invigilator-pause.drawio.png), [duyệt chéo](thesis/diagrams/seq-approval.drawio.png). Tệp `.drawio.png` có nhúng sơ đồ, mở bằng [draw.io](https://www.drawio.com/) là sửa được.

</details>

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Lộ trình

- [x] A2 Key for Schools: làm bài, giám sát, chấm điểm, nhập đề từ PDF, trộn đề theo vị trí máy
- [x] B1 Preliminary for Schools: ba phần thi, các dạng kéo thả của B1, chọn một trong hai câu Writing
- [x] Thang Cambridge English Scale và điểm Speaking nhập tay
- [x] Triển khai HTTPS, kiểm thử tải 200 thí sinh, buổi thi thử tự động 17 tình huống
- [x] Thử Safe Exam Browser thật trên một máy
- [ ] Thử trên phòng máy của trung tâm với Safe Exam Browser ở chế độ khóa máy, tai nghe và mạng LAN thật
- [ ] Chỉnh quyển báo cáo theo góp ý của giảng viên và nộp ngày 31/12/2026
- [ ] IELTS (đồ án tốt nghiệp), sau đó B2 First, C1 Advanced, C2 Proficiency

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Góp ý

Đây là đồ án cá nhân nên kho không nhận pull request lớn, nhưng mọi góp ý và báo lỗi đều được hoan nghênh qua [Issues](https://github.com/trhlow/cambridge-exam-prep/issues). Trước khi gửi bản sửa, hãy chạy kiểm thử của phần mình đổi và `npm run lint` cho giao diện.

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Giấy phép

Mã nguồn, tài liệu và sơ đồ do tác giả viết được phát hành theo [giấy phép MIT](LICENSE).

Giấy phép này không áp dụng cho các mẫu của Khoa trong `thesis/refs/faculty-templates/`. Tài liệu thi máy của Cambridge University Press & Assessment và Inspera mà đồ án dựa vào không được đưa lên kho; danh sách ở [thesis/refs/cambridge-digital/README.md](thesis/refs/cambridge-digital/README.md).

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Tác giả

**Trần Hoàng Long**, MSSV 110123025, lớp DA23TTA

- Email: thlong190705@gmail.com
- Điện thoại: 0342478051
- GitHub: [@trhlow](https://github.com/trhlow)

Giảng viên hướng dẫn: ThS. Nhan Minh Phúc.

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>

## Lời cảm ơn

- ThS. Nhan Minh Phúc đã hướng dẫn đồ án.
- Trung tâm Anh ngữ Victory đã đặt ra bài toán, cung cấp yêu cầu nghiệp vụ và góp ý cho từng phiên bản.
- Cambridge University Press & Assessment với các tài liệu ngày thi, tài liệu tập huấn giám thị và bài thi mẫu, là căn cứ để dựng lại giao diện và quy trình.
- [Safe Exam Browser](https://safeexambrowser.org/) của ETH Zurich, trình duyệt khóa dùng ở máy thí sinh.
- [Best-README-Template](https://github.com/othneildrew/Best-README-Template) và [Make a README](https://www.makeareadme.com/), gợi ý bố cục cho tệp này.

<p align="right">(<a href="#readme-top">về đầu trang</a>)</p>
