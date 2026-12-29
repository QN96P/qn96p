# Web portfolio Tạ Quân (QN96P)

## Chạy trên máy
    npm install
    npm start
Mở http://localhost:3000 (tiếng Anh: /en).

## Sửa nội dung
- Chữ, số liệu, dự án, video, liên hệ: `src/content.js`
- Ảnh bìa video (9:16): `public/images/covers/` với tên cuoi-1, cuoi-2, cuoi-3, viral-1, viral-2, viral-3 (.jpg, .webp hoặc .png)
- Ảnh chân dung: `public/images/chan-dung.webp`

## Đưa lên GitHub (repo riêng tư)
1. Trên github.com tạo repo mới, chọn **Private**, không thêm README.
2. Trong thư mục dự án chạy (thay TEN-CUA-BAN):

       git remote add origin https://github.com/TEN-CUA-BAN/web-qn96p.git
       git push -u origin main

## Deploy lên Hostinger (gói Business hoặc Cloud)
1. hPanel > Websites > Add website > chọn Node.js web app.
2. Chọn Import Git repository, kết nối GitHub và chọn repo `web-qn96p`, nhánh `main`.
3. Cài đặt: Framework Express, Node 20 trở lên, file khởi động `server.js`. Không có bước build.
4. Bấm Deploy. Mỗi lần `git push`, Hostinger tự cập nhật.
5. Gắn tên miền sau khi mua.

Tên nút trong hPanel có thể khác đôi chút.
