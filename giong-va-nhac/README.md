# Giọng đọc và nhạc nền cho các game

- `lines.json`: mọi câu các game đọc (game, ngôn ngữ, chữ, đường dẫn file giọng).
- `tools/build_lines.py`: gom câu từ mã của bốn game ra `lines.json`.
- `tools/gen_voice.py`: tạo giọng bằng VieNeu-TTS v3 Turbo từ đoạn ghi âm mẫu, cắt khoảng lặng, cân âm lượng, giới hạn đỉnh, xuất MP3. Chạy được trên CPU (`pip install vieneu`).
- `tools/qa_asr.py`, `tools/regen_best.py`: cho Whisper nghe lại từng câu, câu nghe chưa khớp thì tạo lại vài lần và giữ bản nghe rõ nhất.
- `tools/apply_chars.py`: cho mỗi bạn thú một giọng riêng từ giọng của bố (mèo, gà con, thỏ, ong cao và nhanh hơn; chó, gấu, sư tử, rùa trầm và chậm hơn).
- `tools/make_index.py`: viết danh sách giọng (`assets/voice/index.js`, hoặc `assets/manifest.json` cho Sóc Con Bé Tí) và chép nhạc cho từng game.
- `tools/compose.py`, `music/`: nhạc không lời tự sáng tác bằng code, phát bằng FluidSynth với bộ âm FluidR3_GM (giấy phép MIT). Có cả file MIDI.
- `qa-report.json`: kết quả máy nhận dạng nghe lại từng câu (chữ cần đọc, chữ máy nghe được, điểm giống nhau từ 0 đến 1). Từ đơn tiếng Việt thường bị máy nghe nhầm dù đọc đúng, nên điểm thấp ở đây chỉ là gợi ý cần nghe lại.
- `VOICE-NOTE.txt`: ghi chú về giọng nhân bản.

File ghi âm gốc và mô hình giọng không được đưa lên kho này.
