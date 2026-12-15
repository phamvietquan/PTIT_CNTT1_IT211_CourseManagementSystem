# Spec: Giới hạn thời lượng một lịch

## Vấn đề
Có người giữ phòng cả ngày rồi chỉ dùng một tiếng, nhưng Phòng Mai thường dùng cho đào tạo nên cần khung thời gian dài hơn các phòng họp nhỏ.

## Phạm vi
- **Làm:**
  - Áp dụng giới hạn thời lượng theo phòng cho cả **đặt mới** (`POST /api/bookings`) và **đổi giờ** (`PATCH /api/bookings/:id/reschedule`):
    - **Phòng Mai:** từ **15 phút** đến **4 giờ (240 phút)** (tính cả hai đầu biên).
    - **Phòng Sen, Phòng Trúc** (và mặc định cho các phòng khác): từ **15 phút** đến **2 giờ (120 phút)** (tính cả hai đầu biên).
  - Kiểm tra bắt buộc ở **máy chủ**; nếu vượt giới hạn hoặc quá ngắn thì không lưu, giữ nguyên lịch cũ (khi đổi giờ), và trả HTTP `400` kèm lời báo nói rõ giới hạn của phòng đó.
- **Không làm:**
  - Không đặt hạn mức tổng thời lượng theo người.
  - Không đụng tới, không tự hủy hay cắt ngắn các lịch đã đặt từ trước.
  - Không làm màn quản trị cấu hình giới hạn theo phòng.

## Hành vi
- Khi đặt mới hoặc đổi giờ:
  - Thời lượng `< 15 phút` → máy chủ từ chối (HTTP `400`) với lời báo: `"Mỗi lịch cần dài ít nhất 15 phút"`.
  - Thời lượng `> 240 phút` đối với **Phòng Mai** → máy chủ từ chối (HTTP `400`) với lời báo: `"Phòng Mai chỉ được đặt tối đa 4 giờ"`.
  - Thời lượng `> 120 phút` đối với **Phòng Sen** / **Phòng Trúc** (các phòng còn lại) → máy chủ từ chối (HTTP `400`) với lời báo: `"<Tên phòng> chỉ được đặt tối đa 2 giờ"` (ví dụ: `"Phòng Sen chỉ được đặt tối đa 2 giờ"`).
- Khi đổi giờ bị từ chối, **không hủy lịch cũ** (`cancelled_at` giữ `NULL`) và **không tạo dòng lịch mới**.

## Trường hợp biên (chốt bổ sung ngoài tin nhắn)
1. **Lịch dài đã tồn tại từ trước:** Giữ nguyên hoàn toàn trong cơ sở dữ liệu và danh sách hiển thị (không tự hủy hay sửa), đúng theo yêu cầu *"Mấy lịch đã đặt rồi thì thôi, đừng đụng vào"*.
2. **Chủ động đổi giờ trên một lịch đã có (kể cả lịch dài cũ):** Khung giờ **mới** sau khi đổi vẫn phải thỏa đúng giới hạn của phòng tương ứng (15 phút–4 giờ với Phòng Mai; 15 phút–2 giờ với hai phòng kia). Nếu khung giờ mới không hợp lệ, từ chối và giữ nguyên lịch cũ.
3. **Thời lượng tối thiểu của Phòng Mai:** Giữ nguyên tối thiểu **15 phút** như các phòng khác (không nới lỏng hay tăng mức tối thiểu).
4. **Phòng không tồn tại:** Nếu `POST /api/bookings` gửi `roomId` không tồn tại trong bảng `rooms`, máy chủ từ chối HTTP `400` (`"Phòng không tồn tại"`).

## Tiêu chí nghiệm thu
1. **Phòng Mai — đặt mới:** `09:00–13:00` (4 giờ) → thành công; `09:00–13:01` (4 giờ 1 phút) → bị từ chối với lời báo nêu rõ tối đa 4 giờ; `09:00–09:15` → thành công; `09:00–09:14` → bị từ chối.
2. **Phòng Sen / Phòng Trúc — đặt mới:** `09:00–11:00` (2 giờ) → thành công; `09:00–11:01` (2 giờ 1 phút) → bị từ chối với lời báo nêu rõ tối đa 2 giờ; `09:00–09:15` → thành công; `09:00–09:14` → bị từ chối.
3. **Phòng Sen / Phòng Trúc — đổi giờ:** Đổi giờ một lịch thành dài `2 giờ 1 phút` (vd `09:00–11:01`) hoặc `4 giờ` (`08:00–12:00`) → máy chủ từ chối (HTTP `400`), lịch cũ giữ nguyên không bị hủy (`cancelled_at IS NULL`).
4. **Phòng Mai — đổi giờ:** Đổi giờ một lịch Phòng Mai thành `4 giờ` (vd `13:00–17:00`) → thành công; đổi thành `4 giờ 1 phút` (`13:00–17:01`) hoặc `14 phút` → bị từ chối, lịch cũ giữ nguyên.
5. **Lịch đã đặt từ trước:** Không bị xóa, không bị ghi `cancelled_at` sau khi áp dụng quy tắc mới.
