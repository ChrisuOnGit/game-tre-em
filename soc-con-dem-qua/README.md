# Sóc Con Đếm Quả

Game đếm số cho bé 3 đến 5 tuổi (chưa cần biết đọc). Chơi bằng cách chạm trên điện thoại, máy tính bảng, hoặc bấm chuột trên máy tính.

## Cách chơi

1. Tải file `index.html` trong thư mục này về máy.
2. Mở file bằng Safari, Chrome hoặc Edge.
3. Bấm nút xanh để vào bản đồ, chọn chặng và chơi. Mọi hướng dẫn được đọc thành tiếng.

## Có gì trong game

- 24 chặng, mỗi chặng 4 lượt ngắn: chạm để đếm từ 1 đến 10, chọn số đúng, hái đủ quả cho Sóc, so bên nhiều hơn và ít hơn, tìm đĩa có đúng số quả, thêm một và bớt một, nối số với đĩa quả.
- Mỗi lần bé làm đúng, một bạn thú nhảy ra khen bé.
- Không có đồng hồ đếm giờ và không bị thua. Sai thì Sóc đếm cùng bé rồi cho thử lại.
- Hết mỗi chặng bé được một hình dán. Mỗi bộ sưu tập có 30 ô (lần lượt: Bạn thú, Vườn trái cây, Xe và bầu trời). Bộ đầy thì đổi được 1 phiếu bé ngoan; phiếu cộng dồn, bắt đầu từ 0, và nút Dùng 1 phiếu trừ đi 1 (không xuống dưới 0). Hình dán mới nhất và số phiếu hiện ở màn hình đầu; bấm vào đó hoặc nút quyển sách để mở sổ hình dán.
- Góc phụ huynh (giữ nút bánh răng 2 giây): nhiều hồ sơ cho nhiều bé, ghép ảnh mặt bé vào Sóc Con, chỉnh âm lượng nhạc, hiệu ứng và giọng đọc, chọn tiếng Việt hoặc tiếng Anh, mở sẵn mọi chặng.

## Giọng đọc

Nên thu giọng của bố mẹ trước khi cho bé chơi: vào Góc phụ huynh, mục Giọng nói, bấm Thu và đọc lần lượt 29 câu ngắn (khoảng 3 đến 5 phút), game tự chuyển sang câu tiếp theo. Giọng thu luôn được dùng trước. Câu nào chưa thu sẽ dùng giọng đọc có sẵn của máy nếu máy có giọng tiếng Việt (giọng máy thường đọc chưa chuẩn), nếu không thì chỉ hiện chữ.

## Dữ liệu

Tiến độ, ảnh và giọng thu chỉ lưu trong trình duyệt trên máy đó (localStorage). File game không gửi gì lên mạng. Xoá dữ liệu trình duyệt sẽ mất hết.

## Giọng đọc và nhạc nền

Giọng đọc (giọng của bố, tạo bằng VieNeu-TTS) và nhạc nền không lời nằm trong thư mục `assets` cạnh file game. Giữ thư mục này cạnh file .html khi chép game sang máy khác. Trong cài đặt có thanh âm lượng giọng đọc và lựa chọn "Bản nhạc có sẵn" hoặc "Nhạc tự tạo". Giấy phép nhạc ở `assets/music/LICENSES.txt`.

Thứ tự giọng: giọng phụ huynh tự thu, rồi giọng có sẵn của bố, rồi giọng đọc của máy. Mỗi bạn thú nhảy ra khen có câu khen riêng bằng giọng của bố (12 bạn thú, tiếng Việt và tiếng Anh).
