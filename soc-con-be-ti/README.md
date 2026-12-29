# Sóc Con Bé Tí

Game chạm và nghe cho bé 2 đến 3 tuổi, tiếng Việt và tiếng Anh (hoặc song ngữ). Bé chưa cần biết đọc: mỗi màn một hình thật to, tên được đọc to và rõ, ví dụ "Màu vàng!", "Con mèo! Meo meo!", "Yellow!", "Cat!".

## Cách chơi

1. Tải file `index.html` cùng thư mục `assets` trong thư mục này về máy.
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

Thứ tự dùng: giọng bố mẹ tự thu trong Góc phụ huynh, rồi giọng có sẵn của bố trong game (thư mục `assets/clips/`, đủ 83 câu tiếng Việt và 83 câu tiếng Anh, tạo bằng VieNeu-TTS), rồi giọng đọc của máy. Game không dùng giọng Claude.

Danh sách câu nằm ở `src/voice-lines.json`, các file giọng ở `assets/clips/<vi|en>/<id>.mp3`, nhạc nền ở `assets/music/<home|play|reward>.mp3`, tất cả được liệt kê trong `assets/manifest.json` và `assets/manifest.js`. Giọng và nhạc chạy cả khi mở file trực tiếp từ máy, miễn là thư mục `assets` nằm cạnh `index.html`.

Nhạc nền là nhạc không lời sáng tác riêng cho game (giấy phép ở `assets/music/LICENSES.txt`), chỉ gồm nốt ngắn.

## Mã nguồn

`src/` có bản tách file (index.html, lines.js, app.js). `index.html` ở thư mục này là bản gộp một file.

Mọi dữ liệu (ảnh, giọng thu, cài đặt) chỉ nằm trong trình duyệt của máy đó.
