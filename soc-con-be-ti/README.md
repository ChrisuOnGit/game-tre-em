# Sóc Con Bé Tí

Game chạm và nghe cho bé 2 đến 3 tuổi, tiếng Việt và tiếng Anh (hoặc song ngữ). Bé chưa cần biết đọc: mỗi màn một hình thật to, tên được đọc to và rõ, ví dụ "Màu vàng!", "Con mèo! Meo meo!", "Yellow!", "Cat!".

## Cách chơi

1. Tải file `index.html` trong thư mục này về máy.
2. Mở file bằng Safari, Chrome hoặc Edge.
3. Chạm một trong bốn ô ở màn hình đầu: Màu sắc, Con vật, Các hình, Đếm 1 đến 3.

## Có gì trong game

- 8 màu, 10 con vật (kèm tiếng kêu), 5 hình (tròn, vuông, tam giác, ngôi sao, trái tim) và đếm 1, 2, 3.
- Màn "xem và nghe": một hình to, chạm vào hình để nghe lại, chạm mũi tên xanh để sang màn sau.
- Màn "tìm": hai hình to, "Đâu là màu vàng?". Chạm nhầm thì hình đó tự đọc tên mình, lần nhầm thứ hai Sóc Con chỉ hình đúng. Không có âm báo sai, không điểm, không đếm giờ.
- Chạm đúng thì một bạn thú hiện lên khen ("Giỏi quá!", "Hoan hô!").
- Hết lượt bé chạm bóng bay, mỗi quả bóng đọc tên màu của nó.
- Nút về trang đầu phải giữ 1 giây để bé khỏi bấm nhầm.
- Góc phụ huynh (giữ nút bánh răng 2 giây): ngôn ngữ (Việt, Anh, song ngữ), chỉ xem và nghe hoặc thêm câu hỏi tìm, số màn mỗi lượt, bật tắt chủ đề, nhiều hồ sơ cho nhiều bé, ghép ảnh mặt bé vào Sóc Con, âm lượng nhạc, hiệu ứng, giọng đọc.

## Giọng đọc

Thứ tự dùng: giọng bố mẹ tự thu trong Góc phụ huynh, rồi giọng có sẵn trong game (thư mục `assets/clips/`, đang chuẩn bị), rồi giọng đọc của máy. Câu chưa có giọng chỉ hiện chữ dưới hình. Game không dùng giọng Claude.

Danh sách đủ 83 câu (tiếng Việt và tiếng Anh) nằm ở `src/voice-lines.json`. Khi có file giọng, đặt chúng vào `assets/clips/vi/<id>.mp3`, `assets/clips/en/<id>.mp3`, nhạc nền vào `assets/music/<home|play|reward>.mp3`, và liệt kê trong `assets/manifest.json`. Giọng và nhạc có sẵn chỉ chạy khi game được mở qua một trang web (ví dụ bản trên claude.ai), không chạy khi mở file trực tiếp từ máy.

Nhạc nền hiện là nhạc tự tạo trong game, chỉ gồm nốt ngắn.

## Mã nguồn

`src/` có bản tách file (index.html, lines.js, app.js). `index.html` ở thư mục này là bản gộp một file.

Mọi dữ liệu (ảnh, giọng thu, cài đặt) chỉ nằm trong trình duyệt của máy đó.
