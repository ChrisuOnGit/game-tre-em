# Vườn Chữ

Game học từ vựng tiếng Việt và tiếng Anh cho bé lớp 1 đến lớp 5. Mỗi chủ đề là một chậu cây trong khu vườn, cây lớn dần khi bé học đúng.

## Hai bản

| Bản | File | Có gì |
|---|---|---|
| Điện thoại | `vuon-chu-dien-thoai.html` | Nghe từ chạm đúng hình, chọn dấu thanh, ghép chữ, lật thẻ tìm cặp |
| Máy tính | `vuon-chu-may-tinh.html` | Như bản điện thoại, thêm gõ từ, mưa chữ và bảng theo dõi cho phụ huynh |

## Tính năng chung

- Nhiều hồ sơ cho nhiều bé, có sao lưu và khôi phục.
- Ghép ảnh mặt bé vào nhân vật (ảnh chỉ lưu trong trình duyệt).
- Nhạc nền, hiệu ứng và bảng chỉnh âm lượng riêng cho từng hồ sơ.
- Chuỗi trả lời đúng có Cô Ong cổ vũ, chọn độ khó, khu vườn đổi theo mùa và đồ trang trí.

## Cách mở

1. Tải file của bản muốn chơi về máy.
2. Mở bằng Chrome hoặc Edge (trên điện thoại: mở bằng Chrome hoặc Safari).
3. Game chạy không cần mạng. Khi có mạng, chữ hiển thị bằng phông Baloo 2 cho đẹp hơn.

## Giọng đọc

Game dùng giọng đọc có sẵn trên máy. Nếu máy không có giọng tiếng Việt hoặc tiếng Anh, bé vẫn chơi được bằng chữ và hình. Có thể cài thêm giọng đọc trong phần cài đặt ngôn ngữ của Windows, Android hoặc iOS.

## Dữ liệu

Tiến độ của bé chỉ lưu trong trình duyệt trên máy đó (localStorage). Khi mở file tải về, hãy sao lưu bằng mã sao lưu; nút lưu file .json chỉ hiện khi chơi trong Claude.

## Mã nguồn

Thư mục `src/` chứa mã nguồn tách rời (data.js, core.js, sound.js, scene.js, face.js, app.js, extra.js và CSS). Hai file .html ở trên là bản gộp sẵn từ các file này.

## Giọng đọc và nhạc nền

Giọng đọc (giọng của bố, tạo bằng VieNeu-TTS) và nhạc nền không lời nằm trong thư mục `assets` cạnh file game. Giữ thư mục này cạnh file .html khi chép game sang máy khác. Trong cài đặt có thanh âm lượng giọng đọc và lựa chọn "Bản nhạc có sẵn" hoặc "Nhạc tự tạo". Giấy phép nhạc ở `assets/music/LICENSES.txt`.

Mọi từ và câu trong bộ từ vựng (322 mục tiếng Việt, 223 mục tiếng Anh) đều có giọng đọc sẵn, kèm lời khen của Cô Ong khi bé trả lời đúng liên tục và câu chúc khi xong bài. Hai bản điện thoại và máy tính dùng chung thư mục `assets`. Giọng đọc được gói thành hai tệp `assets/voice/vi.js` và `assets/voice/en.js` (khoảng 3 MB) để tải nhanh, mỗi tệp chỉ tải khi bé học ngôn ngữ đó. Game không còn dùng giọng Claude.
