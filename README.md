# TPP Academy — Liquid Glass

Mã nguồn bản giao diện trang chủ TPP được tạo theo yêu cầu làm mới hình thức, giữ nội dung nguồn đã khảo sát. Đây không phải mã nguồn hệ thống TPP đang hoạt động.

## Thành phần

- index.html: nội dung và cấu trúc trang, có nhúng ảnh logo và ảnh chính.
- styles.css: giao diện liquid glass, bố cục đáp ứng và chế độ sáng/tối.
- app.js: menu điện thoại, sáng/tối, danh sách trượt, xem ảnh lớn và hành vi bản xem thử.

## Chạy bản giao diện

Giải nén toàn bộ thư mục, rồi mở index.html bằng trình duyệt hiện đại. Không cần cài thư viện hoặc chạy bước build. Có thể đưa nguyên thư mục lên máy chủ web tĩnh.

Cần kết nối Internet để tải các ảnh nội dung còn lại từ địa chỉ công khai của TPP và mở các liên kết đến website gốc. Ảnh được tải trễ; việc truy cập phụ thuộc nguồn ảnh bên ngoài. Khi triển khai thật, nên đưa các ảnh vào kho tài nguyên do TPP quản lý.

## Đã có

- Giao diện trang chủ tối/sáng và các điểm ngắt cho màn hình nhỏ.
- 31 sách, 6 khóa học, 3 bộ luyện nghe, 10 thẻ Reels, 5 bài thi riêng biệt, 6 đối tác và 11 ảnh hoạt động từ nội dung khảo sát.
- Menu điện thoại, danh sách trượt, xem ảnh lớn, nút về đầu trang.
- Giảm chuyển động theo thiết lập hệ thống; nhãn truy cập cơ bản và thao tác bàn phím.

## Chưa tích hợp

- Chưa kết nối CMS, API, đăng nhập, chấm bài, phát Reels hoặc backend của TPP. Các liên kết nội dung mở website gốc.
- Biểu mẫu tư vấn là bản xem thử: chặn gửi, không lưu nội dung đã nhập và thông báo rõ thông tin chưa được gửi. Không được coi là biểu mẫu đăng ký thật.
- Chưa triển khai lên tpp.edu.vn; đây chỉ là trang chủ, không phải toàn bộ các trang con.
- Nội dung là bản chụp từ nguồn ngày 27/11/2026, không tự cập nhật khi website gốc thay đổi.

## Khi tích hợp vào website thật

1. Chuyển cấu trúc và kiểu dáng sang các thành phần của mã nguồn hiện tại.
2. Liên kết lại dữ liệu động và URL theo router hiện có.
3. Kết nối form tư vấn với API thực tế, xử lý xác thực, lỗi và phản hồi gửi thành công thực.
4. Giữ nội dung, giá, đường dẫn, tài nguyên và logic làm bài theo nguồn đã được chủ nội dung xác nhận.
5. Kiểm thử trực quan trên thiết bị thật, hiệu năng, tương phản và các luồng nghiệp vụ trước khi thay thế website.

## Lưu ý dữ liệu nguồn

Các nội dung như “10 năm phát triển”, năm thành lập 2019 và học phí hiển thị 1đ/2đ… được giữ theo nguồn, không tự điều chỉnh; cần chủ nội dung xác nhận trước khi triển khai thật.

Logo, hình ảnh và nội dung TPP được sử dụng làm tư liệu cho bản thiết kế theo yêu cầu; gói mã không cấp thêm quyền sử dụng đối với các tài nguyên này.

## Kiểm tra đã thực hiện

Đã đối chiếu 494 nút văn bản nguồn, liên kết và danh mục ảnh; chạy 16 kiểm tra logic DOM và kiểm tra cú pháp JavaScript. Đây không thay thế kiểm thử trực quan đầy đủ hoặc kiểm thử end-to-end với hệ thống TPP.
