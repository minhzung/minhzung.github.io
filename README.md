# mindjour

> Awaken The Monster Inside

Blog cá nhân về ghi chú đọc sách và trực quan hóa dữ liệu bằng R, xuất bản trên GitHub Pages.

## Build và xem trước

Cần Node.js 24 và npm. Không cần Astro, bundler, CSS framework hay dịch vụ bên ngoài khi build.

```sh
npm ci --ignore-scripts
npm test
npm run build
python3 -m http.server 8129 --bind 127.0.0.1 --directory dist
```

Mở <http://localhost:8129>. Python chỉ dùng để xem trước; có thể dùng bất kỳ static file server nào có phục vụ `index.html` trong thư mục. Sau khi sửa nội dung, chạy lại `npm run build`.

## Viết bài

- Tạo `content/posts/<slug>.md` cho nội dung và `content/posts/<slug>.json` cho metadata. Tên file quyết định URL `/posts/<slug>/`; khi sửa bài đã đăng, giữ nguyên tên file để không đổi URL.
- Metadata gồm `title`, `description`, `date` (ISO 8601), `author`, `category` (`books`, `ggplot` hoặc `records`) và `image`. Có thể đặt `headline` để dùng tiêu đề ngắn hơn khi bài nằm ở đầu trang chủ. Đặt `"draft": true` để build bỏ qua bài.
- Đặt ảnh trong `public/assets/` và dùng đường dẫn `/assets/...` trong Markdown/JSON. Dùng liên kết `/posts/<slug>/` giữa các bài. Code block và bảng GFM được hỗ trợ; các bảng notebook HTML cũ được giữ lại. Không cần JSX/MDX.
- Danh sách sách nằm trong `content/books.json`. Có thể đặt `Link` đến bài đã xuất bản tương ứng.
- Chỉ build nội dung tin cậy từ repo: Marked giữ raw HTML để tương thích bảng notebook, **không sanitize HTML do người lạ gửi**. Không thêm script vào bài viết.

## Thiết kế

Giữ nền giấy ấm, logo, chế độ tối và cách dùng font của blog gốc: sans hệ thống cho tiêu đề, mono cho điều hướng và Literata cho bài viết, trích dẫn và mô tả. Trang chủ dùng khoảng trắng để phân cấp thay cho khung lồng nhau. Điều hướng và phần chú thích trên ảnh bài mới dùng nền kính mờ, không có bóng đổ. Tham khảo tiêu chí nhận diện bố cục/copy rập khuôn từ [21st](https://21st.dev/blog/website-not-look-ai-generated) và [BUREAU](https://acf1210.github.io/bureau/en/antislop.html).

## Dependencies và deploy

- `marked` là dependency npm duy nhất, chỉ dùng khi build, pin phiên bản trong `package.json` và khóa integrity trong `package-lock.json`. Bài code R vẫn hiển thị trong khung code, không dùng thư viện tô cú pháp.
- Font Literata lấy từ `@fontsource-variable/literata@5.2.5`, chỉ giữ ba subset normal cần cho tiếng Việt và Latin. Font được phục vụ trực tiếp từ `public/fonts/` theo [SIL Open Font License](public/fonts/OFL-Literata.txt), không tải từ CDN. Không còn dịch vụ quote bên ngoài.
- `npm ci` không chạy lifecycle scripts (`.npmrc`); CI audit, test và build trên PR. Các GitHub Actions được pin theo commit SHA. Jobs build không có quyền Pages; job deploy chỉ chạy từ `main` và chỉ upload bản tĩnh trong `dist/`.
- Trong **Settings → Pages**, nguồn deploy cần là **GitHub Actions**. `npm audit` phản ánh advisory đã biết ở thời điểm chạy, không phải bảo đảm tuyệt đối. Khi cập nhật Marked, kiểm tra diff lockfile, chạy audit/test và review đầu ra.
