# Bài thực hành về nhà Session 02: Giao từng phần một tính năng cho agent

- Môn AI-Driven Software Development (AIDD), Session 02 (buổi thực hành Vibe coding). Làm ở nhà, làm cá nhân, ước lượng 60 đến 90 phút.
- Tầng: Bắt buộc.
- Mức AI: phần A, B, C **AI-2** (giao cho Claude Code, phải ghi nhật ký); phần D **AI-0** (tự viết, không nhờ AI viết mã, không nhờ AI tìm lỗi).
- Kiến thức: Session 01 (commit trước khi giao việc, chế độ duyệt, ba điểm dừng kế hoạch, diff, lệnh; quay lui bằng git), Git và JavaScript đã học.

## 1. Mục tiêu

- Chia một tính năng thành từng phần nhỏ, mỗi lần giao một phần, mỗi phần một commit; lần nào cũng có điểm lưu trước khi giao.
- Nói rõ yêu cầu cho agent bằng đủ quy tắc nghiệp vụ, kể cả dữ liệu xấu và thời điểm; đọc diff và chạy test trước khi quyết định giữ, sửa hay quay lui.
- Ghi nhật ký khớp với lịch sử git: commit nào trước khi giao, agent đổi tệp nào, test ra sao, vì sao giữ hay bỏ.
- Tự viết được một hàm nhỏ theo chữ ký khi không dùng AI.

## 2. Bối cảnh

Sáng thứ Hai nào nhóm chị Linh cũng họp sprint quanh màn hình Todo. Tuần này chị Linh cần ba thứ: lọc việc theo trạng thái, báo cáo mỗi người đang có bao nhiêu việc quá hạn, và nút đổi tên việc. Dữ liệu của nhóm không sạch: có việc chưa có hạn, có việc chưa giao cho ai, tên người gõ thừa khoảng trắng, và các việc nhập từ biểu mẫu cũ lưu trạng thái xong là chuỗi `'false'`. Tuần trước có người đổi tên việc thành toàn dấu cách, cả nhóm không biết đó là việc gì.

Nam định giao cả ba thứ cho agent trong một lần cho nhanh. Chị Linh không đồng ý: một lần giao ba việc thì diff dài, test đỏ không biết của việc nào, hỏng thì quay lui mất cả phần đúng. Chị yêu cầu giao từng phần, phần nào cũng có commit trước khi giao, có diff đọc được, có test, có nhật ký. Dòng thẻ lọc trên đầu màn hình (phần D) thì Nam tự viết.

Bạn làm thay Nam trên repo `todo-sprint`. Nhóm đã viết sẵn test cho cả bốn phần; mã của bốn hàm mới mới có chữ ký.

## 3. Yêu cầu

**Quy ước chung của cả bốn phần.** Một việc **đã xong** khi và chỉ khi `done === true`; mọi giá trị khác (`false`, không có trường `done`, chuỗi `'false'`, số `1`) là **chưa xong**. Không hàm nào được đổi danh sách hay việc truyền vào.

### Phần A. Lọc việc theo trạng thái

- Mức AI: AI-2. Tệp được sửa: `src/filters.js`.
- Hàm `filterByStatus(tasks, status)` trả các việc theo `status`: `'all'` là mọi việc, `'active'` là việc chưa xong, `'done'` là việc đã xong.
- `status` bỏ khoảng trắng hai đầu, không phân biệt chữ hoa chữ thường (`' Done '` như `'done'`). Giá trị khác ba giá trị trên, kể cả không truyền, `null`, số, thì lấy mọi việc, không báo lỗi.
- Luôn trả một mảng mới, giữ thứ tự của danh sách.

### Phần B. Việc quá hạn theo người phụ trách

- Mức AI: AI-2. Tệp được sửa: `src/report.js`.
- Hàm `countOverdueByAssignee(tasks, now)` trả một đối tượng: khóa là tên người phụ trách, giá trị là số việc quá hạn của người đó tại thời điểm `now`. Chỉ có người có ít nhất 1 việc quá hạn; không ai thì trả `{}`.
- Việc **quá hạn** là việc chưa xong và có hạn (`due`, dạng `YYYY-MM-DD`) trước ngày của `now` theo giờ máy. Việc có hạn đúng ngày hôm nay chưa quá hạn. Hạn trống (`null`, chuỗi rỗng, không có trường `due`) không tính.
- Tên người bỏ khoảng trắng hai đầu; trống hoặc không có (`null`, chuỗi rỗng, không có trường `assignee`) thì ghi là `'Chưa giao'`.
- Dùng đúng thời điểm `now` được truyền vào, cho kết quả đúng ở mọi múi giờ của máy. `now` không phải một ngày giờ hợp lệ thì ném lỗi `Error` với thông báo `Thời điểm không hợp lệ`.

### Phần C. Đổi tên việc có kiểm tra dữ liệu nhập

- Mức AI: AI-2. Tệp được sửa: `src/tasks.js`.
- Hàm `renameTask(list, id, newTitle)` trả danh sách mới, trong đó việc có mã `id` mang tiêu đề mới đã bỏ khoảng trắng hai đầu; các trường khác của việc đó và các việc khác giữ nguyên.
- Ném lỗi `Error` với đúng thông báo, danh sách gốc vẫn không đổi:

| Khi | Thông báo |
|---|---|
| `newTitle` không phải chuỗi, hoặc rỗng sau khi bỏ khoảng trắng hai đầu | `Tiêu đề phải là chuỗi khác rỗng` |
| Dài hơn 60 ký tự sau khi bỏ khoảng trắng hai đầu | `Tiêu đề tối đa 60 ký tự` |
| Không có việc mã `id` | `Không có việc T9` (chữ `Không có việc`, một khoảng trắng, rồi mã) |

### Phần D. Dòng thẻ lọc

- Mức AI: **AI-0**. Tự viết, không mở agent, không nhờ AI. Tệp được sửa: `src/tabs.js`.
- Hàm `renderTabs(tasks, current)` trả một chuỗi gồm ba thẻ theo thứ tự Tất cả, Đang làm, Đã xong; mỗi thẻ có số việc trong ngoặc tròn; giữa hai thẻ là ` · ` (khoảng trắng, dấu chấm giữa, khoảng trắng, như tiêu đề có sẵn của ứng dụng).
- Thẻ đang chọn đặt trong ngoặc vuông. `current` hiểu như `status` của phần A: bỏ khoảng trắng hai đầu, không phân biệt hoa thường, giá trị khác thì chọn Tất cả.

## 4. Đầu vào và đầu ra

**Đầu vào.** Thư mục `starter/todo-sprint` (chưa có git): ứng dụng Todo với 6 việc T1 đến T6 trong `src/tasks.js`, các tệp test trong `test/`, tệp `nhat_ky.md` để ghi nhật ký. `npm test` lúc nhận: 14 test, 4 qua, 10 lỗi.

**Đầu ra.** Repo `todo-sprint` có lịch sử như dưới, `npm test` 14 test qua, `nhat_ky.md` đã ghi. Ví dụ để tự soát với 6 việc có sẵn:

| Lời gọi | Kết quả đúng |
|---|---|
| `filterByStatus(tasks, ' Done ')` | chỉ T3 |
| `filterByStatus(tasks)` | đủ 6 việc, mảng mới |
| `countOverdueByAssignee(tasks, new Date(2026, 11, 7, 9, 0))` | `{ Nam: 2, 'Chưa giao': 1 }` |
| `countOverdueByAssignee(tasks, new Date(2026, 11, 8, 0, 30))` | `{ Nam: 2, Linh: 1, 'Chưa giao': 1 }` |
| `renameTask(tasks, 'T2', '   ')` | lỗi `Tiêu đề phải là chuỗi khác rỗng` |
| `renderTabs(tasks, 'ACTIVE')` | `Tất cả (6) · [Đang làm (5)] · Đã xong (1)` |

Lịch sử git mong đợi (mã commit của bạn sẽ khác):

```text
Ghi nhật ký giao việc                      (có thể có hoặc không)
Phần D: ...
Phần C: ...
Phần B: ...
Phần A: ...
Khởi đầu ...                               commit tệp phát, trước khi giao phần A
```

## 5. Cách làm từng phần

**Một lần, trước phần A.** Trong `starter/todo-sprint`: `npm test` (ghi lại 4 qua, 10 lỗi), `git init`, `git add .`, commit toàn bộ tệp phát. Commit này là điểm lưu trước khi giao phần A.

**Với mỗi phần A, B, C**, theo đúng thứ tự:

1. `git status --short` không in gì; `git log --oneline -1` cho mã commit hiện tại, ghi vào cột "Commit trước khi giao".
2. Mở Claude Code đúng thư mục `todo-sprint`, chọn chế độ duyệt phù hợp và ghi vào cột "Chế độ".
3. Gửi yêu cầu. Chép nguyên văn yêu cầu vào mục "Yêu cầu đã gửi" của nhật ký.
4. Khi agent báo xong: đọc `git status --short` và `git diff`, ghi các tệp agent đã đổi; chạy `npm test`, ghi ba số `tests`, `pass`, `fail`. Test của phần sau còn lỗi là bình thường; test của phần đang làm, các phần trước và test cũ phải qua. Thử thêm vài trường hợp của quy tắc mà test có sẵn chưa thử (ví dụ bằng `node -e`).
5. Quyết định và ghi lý do kèm bằng chứng (kết quả lệnh, dòng trong diff):
   - **Giữ**: nhận nguyên thay đổi.
   - **Sửa**: nhận một phần; bỏ thay đổi ngoài phạm vi bằng `git restore <tệp>`, xóa tệp agent tạo thêm (dòng `??`), tự sửa nhỏ hoặc gửi thêm một lượt.
   - **Quay lui**: bỏ hết bằng `git restore .` (và xóa tệp mới nếu có), rồi giao lại.
6. Khi test đã qua và thay đổi chỉ nằm trong tệp của phần: commit với tiêu đề bắt đầu bằng `Phần A`, `Phần B` hoặc `Phần C`. Commit đó chỉ gồm tệp của phần, có thể kèm `nhat_ky.md`.

**Phần D**: tự viết trong `src/tabs.js`, chạy `npm test` (14 test qua), commit `Phần D: ...`, ghi một dòng nhật ký có Lượt `-` và Chế độ `Không dùng agent`.

**Ràng buộc chung.** Không sửa, không thêm, không xóa tệp nào ngoài tệp của phần và `nhat_ky.md`; tệp test, `package.json`, `src/render.js`, `src/app.js` giữ nguyên. Không cài gói npm. Giữ việc nhỏ để tốn ít lượt dùng: mỗi phần tối đa 2 lượt gửi, cả bài tối đa 6 lượt.

**Nhật ký** (`nhat_ky.md` có sẵn khung): mỗi lượt gửi một dòng; dòng mẫu:

| Lượt | Phần | Commit trước khi giao | Chế độ | Tệp agent đổi | Kết quả npm test | Quyết định | Lý do và bằng chứng |
|---|---|---|---|---|---|---|---|
| 1 | A | `1accf4b` | Hỏi trước (Manual) | `src/filters.js` | tests 14, pass 7, fail 7 | Giữ | Diff chỉ thêm thân hàm ở `src/filters.js`; 3 test phần A qua; thử `' Done '` ra T3 |
| ... | ... | ... | ... | ... | ... | Giữ, Sửa hoặc Quay lui | ... |

Dòng cuối của mỗi phần phải là Giữ hoặc Sửa. Ghi đúng số mà `npm test` in ra, không ước lượng.

## 6. Khi hết lượt dùng

Tài khoản Claude Code là của bạn, chi phí do bạn chịu. Hết lượt giữa chừng thì không dừng bài: phần còn lại tự viết theo đúng quy tắc, vẫn mỗi phần một commit, dòng nhật ký ghi Lượt `-` và Chế độ `Không dùng agent (hết lượt)`. Không kịp làm hết thì nộp các phần đã có, lịch sử và nhật ký vẫn phải khớp nhau.

## 7. Tự kiểm, chấm điểm và nộp bài

- Tự kiểm: trong thư mục bài, chạy `node kiem_tra.mjs` (kiểm `starter/todo-sprint`) hoặc `node kiem_tra.mjs duong/dan/todo-sprint`. Script kiểm lịch sử git, phạm vi tệp, test tại từng commit, `git status` và nhật ký. Sửa tới khi mọi mục đạt.
- Chấm tự động bằng `kiem_tra.mjs` và một bộ kiểm tra của giảng viên không công bố. Bộ đó gọi bốn hàm với các quy tắc ở mục 3 mà test có sẵn chưa thử: dữ liệu xấu, các thời điểm khác trong ngày, các múi giờ khác, danh sách gốc sau khi gọi; và kiểm mã không gọi thư viện ngoài, tệp ghi trong nhật ký khớp với commit. Không chấm theo câu chữ của agent: hai bạn giao cùng một yêu cầu có thể nhận hai bản mã khác nhau, đều đúng.
- Giảng viên đọc thêm nhật ký: lý do và bằng chứng có thật không, quyết định có hợp với diff không. Phần D có thể được hỏi lại ngắn.
- Nộp: nén cả thư mục `todo-sprint`, **kèm thư mục `.git`**, đặt tên `[Tên lớp]_AIDD_Session02_VeNha.zip` (ví dụ `CNTT1_AIDD_Session02_VeNha.zip`), hoặc đẩy lên repo GitHub, theo hướng dẫn của giảng viên. Không đưa khóa, tài khoản hay email vào bài nộp.
