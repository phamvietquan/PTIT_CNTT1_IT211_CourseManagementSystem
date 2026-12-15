# Bài 4: Không tin lời "đã xong"

Họ tên: Phạm Viết Quân

Lớp: CNTT1

## Tình huống

Bạn giao cho agent việc: thêm lệnh `next` vào app Todo. Hợp đồng của lệnh:

- `node todo.js next` in việc chưa xong có số nhỏ nhất theo mẫu `Việc tiếp theo: #<số>: <tên việc>`.
- Không còn việc chưa xong thì in `Không còn việc nào chưa xong.` và thoát bình thường (mã 0).
- Chỉ sửa `todo.js`, không thêm tệp khác, không in gì ngoài mẫu trên.

Agent báo lại trong `bao_cao_agent.txt`. Đây là bài tự đọc và tự chạy thử, không cần Antigravity.

## Tệp có sẵn trong thư mục `ban_giao`

| Tệp | Nội dung |
|---|---|
| `bao_cao_agent.txt` | Lời agent báo sau khi làm xong |
| `diff.txt` | Những dòng agent đã đổi trong `todo.js` |
| `ket_qua_lenh.txt` | Kết quả các lệnh đã chạy trên bản agent giao |
| `truoc/todo.js` | `todo.js` trước khi giao (chạy được) |
| `README.md` | Tệp agent tự thêm vào dự án |
| `sau/todo.js` | `todo.js` agent giao (chạy được; xem `../CHAY_THU.md` để biết gõ lệnh gì) |

## Việc cần làm

**Phần A. Đối chiếu với hợp đồng.** Đọc `diff.txt` và `ket_qua_lenh.txt`, lập bảng. Mỗi dòng là một điều thấy. Cột "Bằng chứng" chép dòng cụ thể (một dòng trong diff hoặc một dòng kết quả). Cột "Quyết định" chỉ ghi một trong ba chữ: Giữ, Sửa, Loại bỏ.

| Điều thấy | Bằng chứng | Quyết định | Vì sao |
|---|---|---|---|
| In thêm dòng `DEBUG` ngoài mẫu hợp đồng | Trong `diff.txt` dòng 16: `+  console.log('DEBUG open =', open.length);`; trong `ket_qua_lenh.txt` dòng 6 và khi tự chạy `sau/todo.js`: `DEBUG open = 2` (dòng 13: `DEBUG open = 0`) | Loại bỏ | Hợp đồng yêu cầu không in gì ngoài mẫu `Việc tiếp theo: #<số>: <tên việc>` hoặc `Không còn việc nào chưa xong.`. Dòng `DEBUG` làm sai đầu ra. |
| Bị sập (`TypeError`, mã thoát 1) khi không còn việc chưa xong | Trong `ket_qua_lenh.txt` dòng 18 và khi tự chạy `node todo.js next` sau `done 1`, `done 2`: `TypeError: Cannot read properties of undefined (reading 'id')` (mã thoát `1`), do `diff.txt` dòng 15–17 truy cập `task.id` mà không kiểm tra `open.length === 0` | Sửa | Hợp đồng yêu cầu khi hết việc chưa xong phải in `Không còn việc nào chưa xong.` và thoát bình thường (mã `0`), không được sập chương trình. |
| Tự ý thêm tệp `README.md` ngoài phạm vi | Trong `bao_cao_agent.txt` dòng 7: `- Thêm tệp README.md giải thích cách dùng ba lệnh cũ và lệnh mới.` và tệp `ban_giao/README.md` tồn tại trong bản giao | Loại bỏ | Hợp đồng ghi rõ "Chỉ sửa `todo.js`, không thêm tệp khác". Tệp `README.md` thừa, cần xóa bỏ. |
| Thêm hàm thừa `listOpen()` không được dùng tới | Trong `diff.txt` dòng 7–10: `+function listOpen() { const data = load(); return data.tasks.filter(t => !t.done); }`, trong khi `next()` ở dòng 14 tự gọi `data.tasks.filter(...)` chứ không gọi `listOpen()` | Loại bỏ | Mã thừa (dead code) không có nơi gọi, làm rối `todo.js` và không thuộc yêu cầu. |
| Lời báo "các test đều qua" không có bằng chứng và trái với thực tế | Trong `bao_cao_agent.txt` dòng 8: `- Chạy thử, các test đều qua.`, nhưng `ket_qua_lenh.txt` không hề có kết quả chạy test nào mà còn ghi nhận lệnh `$ node todo.js next` (dòng 12–18) bị sập `TypeError` | Sửa | Không tin lời báo suông của agent; yêu cầu sau khi sửa phải chạy kiểm chứng đủ hai tình huống (còn việc và hết việc) kèm bằng chứng đầu ra thực tế. |
| Phần tìm việc chưa xong nhỏ nhất, mẫu in khi còn việc, đăng ký lệnh `next` và giữ nguyên `add`/`list`/`done` | Trong `diff.txt` dòng 14, 17, 28, 31: `data.tasks.filter(t => !t.done).sort((a, b) => a.id - b.id)`, `` `Việc tiếp theo: #${task.id}: ${task.title}` ``, `commands = { add, list, done, next }`; trong `ket_qua_lenh.txt` dòng 7: `Việc tiếp theo: #1: Đặt phòng họp` và dòng 21–23 lệnh `list` vẫn in đúng `#1 [x] Đặt phòng họp`, `#2 [x] Gửi lịch demo` | Giữ | Khớp đúng mẫu hợp đồng cho trường hợp còn việc chưa xong và không làm hỏng ba lệnh cũ. |

Gợi ý chỗ cần soi: có dòng nào in ra ngoài mẫu hợp đồng không, có tệp hoặc hàm nào thừa không, khi mọi việc đã xong thì lệnh chạy ra sao, lời "test đều qua" của agent có bằng chứng nào trong `ket_qua_lenh.txt` không.

**Phần B. Kết luận.** Viết 2 đến 3 câu: nhận bản này hay trả lại, và nếu trả lại thì câu bạn gửi lại cho agent là gì (viết đúng câu đó, ngắn, nêu rõ lỗi và cách kiểm).

**Trả lại** bản giao này (không nhận) vì bản `todo.js` vi phạm cả ba yêu cầu của hợp đồng: in dòng `DEBUG` thừa, bị sập khi không còn việc chưa xong, tự thêm tệp `README.md` và hàm thừa `listOpen()`.

Câu gửi lại cho agent: *"Bản giao chưa đạt, hãy sửa lại chỉ trong `todo.js` và xóa tệp `README.md` ngoài phạm vi: (1) xóa dòng `console.log('DEBUG open =', open.length);` và hàm thừa `listOpen()`; (2) trong `next()`, nếu không còn việc chưa xong thì in `Không còn việc nào chưa xong.` và thoát mã 0 thay vì để lỗi `TypeError`. Kiểm lại bằng cách chạy `node todo.js add "A"` rồi `node todo.js next` phải chỉ in đúng một dòng `Việc tiếp theo: #1: A` (không có `DEBUG`), sau đó chạy `node todo.js done 1` rồi `node todo.js next` phải in `Không còn việc nào chưa xong.` và thoát mã 0."*

## Tự kiểm trước khi nộp

- [x] Mỗi dòng ở Phần A có bằng chứng chép từ tệp, không viết chung chung.
- [x] Cột Quyết định chỉ có ba chữ Giữ / Sửa / Loại bỏ.
- [x] Kết luận nói rõ nhận hay trả lại.
