# とうきょう さんぽ · Dạo phố học tiếng Nhật

Thế giới 3D kiểu Nhật Bản làm bằng Three.js để học tiếng Nhật sơ cấp, phạm vi bài 1.

- **Thị trấn**: ngã tư lớn, trường học, đại học, nhà ga, bệnh viện, ngân hàng, dãy cửa hàng, đền thờ, công viên; có ban ngày, hoàng hôn và ban đêm.
- **Từ vựng**: 41 từ và cụm từ, học bằng thẻ hoặc nhặt đèn lồng ngoài phố.
- **Ngữ pháp**: 7 mẫu câu kèm bài tập. Tám nhân vật để luyện hội thoại.
- **Nghe**: dùng giọng tiếng Nhật của máy, hoặc file âm thanh đi kèm nếu máy không có.
- **Hai quán cà phê hư cấu**: やまかぜコーヒー (cà phê phin) và ほしねこカフェ (espresso), đi vào trong được.
- **Nghe NhacCuaTui**: cửa sổ nhúng trang nhaccuatui.com, người chơi tự bấm phát trên trang.
- **Tàu vòng**: một đoàn tàu sáu toa chạy trên cao quanh thành phố và dừng ở nhà ga.
- **Màn LED**: xem YouTube ở ngã tư lớn bằng cách dán link video, Shorts hoặc danh sách phát.
- **Khu lái xe** (ドライブパーク): khu riêng rộng khoảng 390 × 280 m, vào bằng nút Khu lái xe phía trên bản đồ nhỏ, qua cổng cạnh ngã tư lớn hoặc phím G. Chín loại xe ngồi lên lái được (xe thể thao, cảnh sát, địa hình, tải nhỏ kei, buýt, cứu hỏa, mô tô, go-kart, công thức), đường đua 1,1 km có bấm giờ, sân drift, dốc nhảy, khu địa hình.
- **Taxi**: hai xe đi vòng bốn con đường, dừng đèn đỏ. Bấm Gọi taxi (phím X) để làm khách, ngồi ghế sau ngắm phố; khách không lái được.
- **Kiểm tra**: 20 câu ngẫu nhiên, đạt từ 80 điểm, có phần xem lại câu sai.

Lời giải thích, câu ví dụ, hội thoại, bài nghe, đề kiểm tra và nhân vật đều tự biên soạn. Dự án không liên kết với nhà xuất bản giáo trình nào.

## Chạy trên máy

```
npm install
npm run dev
npm test
npm run build
```

## Lái xe

W A S D hoặc phím mũi tên để lái, phím cách là phanh tay, E lên và xuống xe, C đổi góc nhìn, H còi, L đèn, F còi hụ, R đặt lại xe. Trên điện thoại dùng cần gạt và các nút trên màn hình.

Thông số từng xe ở `src/data/vehicles.js`, vật lý ở `src/lib/drive.js`, đường đua và địa hình ở `src/lib/track.js`, mô hình xe ở `src/world/vehicles.js`.

## Deploy

`.github/workflows/deploy.yml` chạy test, build rồi đưa lên GitHub Pages. Lần đầu cần vào **Settings > Pages > Build and deployment > Source** và chọn **GitHub Actions**.

## Sửa nội dung

Bài học ở `src/data/lesson1.js`, hội thoại ở `src/data/npcs.js`. Khi đổi câu tiếng Nhật, tạo lại âm thanh:

```
pip install pyopenjtalk-plus lameenc numpy
npm run speech:list && python scripts/gen_speech.py
```

Nguồn nhạc và giọng đọc cùng giấy phép: xem [CREDITS.md](CREDITS.md).
