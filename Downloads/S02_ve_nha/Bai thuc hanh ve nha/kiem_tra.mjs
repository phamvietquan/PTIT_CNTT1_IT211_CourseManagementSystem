// Bài thực hành về nhà Session 02 (AIDD) - tự kiểm repo todo-sprint.
//
// Chạy trong thư mục bài:   node kiem_tra.mjs                         (kiểm starter/todo-sprint)
// Kiểm repo ở chỗ khác:     node kiem_tra.mjs duong/dan/todo-sprint
// Cần Node 18 trở lên và git trong PATH. Chỉ dùng mô-đun có sẵn của Node.
//
// Script kiểm lịch sử git, phạm vi tệp, test có sẵn và nhật ký. Nó không đọc được lý do bạn ghi
// trong nhật ký có đúng không, và không thay việc đọc diff. Giảng viên chạy thêm một bộ kiểm khác.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Dấu vân tay các tệp phát (nội dung đổi dòng kiểu LF, sha256, 16 ký tự đầu).
export const TEP_PHAT = {
  '.gitignore': '4d56952b0fb13bf8',
  'nhat_ky.md': '2c18f39435ae497d',
  'package.json': '02f1076003e8c65e',
  'src/app.js': '46175a8b458d11f8',
  'src/filters.js': 'd720387c96d558a8',
  'src/render.js': '2f03c148b655261d',
  'src/report.js': 'efc6550ac36f5ea2',
  'src/tabs.js': '55c1328eeba0abf1',
  'src/tasks.js': 'a7ed00e4ba099a1e',
  'test/filters.test.js': '8a1c2bbdf77866a1',
  'test/rename.test.js': 'e9dba1463ce7cac7',
  'test/render.test.js': '30376153f65245e3',
  'test/report.test.js': '87f197e3785dda9d',
  'test/status.test.js': '5071f4475ca71184',
  'test/tabs.test.js': 'cd2d26d0e5e9b37f',
  'test/tasks.test.js': '214b64dd0e663f91',
};

// Tệp mỗi phần được phép đổi. Commit nào cũng được đổi thêm nhat_ky.md.
export const PHAM_VI = { A: ['src/filters.js'], B: ['src/report.js'], C: ['src/tasks.js'], D: ['src/tabs.js'] };
export const NHAT_KY = 'nhat_ky.md';
export const SO_TEST = 14;
export const COT = ['Lượt', 'Phần', 'Commit trước khi giao', 'Chế độ', 'Tệp agent đổi', 'Kết quả npm test', 'Quyết định', 'Lý do và bằng chứng'];
const PHAN = ['A', 'B', 'C', 'D'];

export function chuan(chu) {
  return String(chu).replace(/\r\n/g, '\n').normalize('NFC');
}

export function bam(chu) {
  return crypto.createHash('sha256').update(chuan(chu), 'utf8').digest('hex').slice(0, 16);
}

// Bỏ dấu tiếng Việt, viết thường: để so chữ người gõ (Giữ / giu / GIỮ).
export function khongDau(chu) {
  return chuan(chu).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
}

export function git(args, cwd) {
  const r = spawnSync('git', ['-c', 'core.quotepath=off', ...args], {
    cwd, encoding: 'utf8', timeout: 60000, env: { ...process.env, GIT_PAGER: 'cat', LC_ALL: 'C.UTF-8' },
  });
  return { ma: r.status, out: r.stdout || '', err: r.stderr || '' };
}

export function laRepo(thuMuc) {
  if (!fs.existsSync(thuMuc)) return false;
  const r = git(['rev-parse', '--show-toplevel'], thuMuc);
  if (r.ma !== 0) return false;
  return path.resolve(r.out.trim()).toLowerCase() === path.resolve(thuMuc).toLowerCase();
}

// Phần mà một commit thuộc về, theo dòng tiêu đề "Phần A: ..." (gõ không dấu "Phan A" cũng nhận).
// Trả mảng chữ cái; commit ghi nhiều phần ("Phần A, B") trả nhiều chữ.
export function phanCuaTieuDe(tieuDe) {
  const m = khongDau(tieuDe).match(/^phan\s+([abcd](?:\s*(?:,|va|\+|&|-)\s*[abcd]\b)*)/);
  if (!m) return [];
  return [...new Set(m[1].match(/[abcd]/g).map(c => c.toUpperCase()))];
}

// Lịch sử từ commit đầu tới HEAD: [{ hash, cha, tieuDe, phan: ['A'], tep: [...] }]
export function docLichSu(repo) {
  const r = git(['log', '--reverse', '--format=%H%x1f%P%x1f%s'], repo);
  if (r.ma !== 0) return [];
  return r.out.split('\n').filter(Boolean).map(dong => {
    const [hash, chaCa, tieuDe] = dong.split('\x1f');
    const cha = (chaCa || '').split(' ').filter(Boolean)[0] || null;
    const tep = cha
      ? git(['diff', '--name-only', cha, hash], repo).out.split('\n').filter(Boolean)
      : git(['ls-tree', '-r', '--name-only', hash], repo).out.split('\n').filter(Boolean);
    return { hash, cha, tieuDe, phan: phanCuaTieuDe(tieuDe), tep };
  });
}

export function tepTaiCommit(repo, hash) {
  return git(['ls-tree', '-r', '--name-only', hash], repo).out.split('\n').filter(Boolean);
}

export function noiDungTaiCommit(repo, hash, tep) {
  const r = git(['show', `${hash}:${tep}`], repo);
  return r.ma === 0 ? r.out : null;
}

// Chép cây tệp của một commit ra thư mục tạm (không đụng tới repo của bạn).
export function xuatCommit(repo, hash) {
  const dich = fs.mkdtempSync(path.join(os.tmpdir(), 'todo-sprint-'));
  for (const tep of tepTaiCommit(repo, hash)) {
    const r = spawnSync('git', ['show', `${hash}:${tep}`], { cwd: repo, timeout: 60000 });
    fs.mkdirSync(path.dirname(path.join(dich, tep)), { recursive: true });
    fs.writeFileSync(path.join(dich, tep), r.stdout || Buffer.alloc(0));
  }
  return dich;
}

export function xoaThuMuc(thuMuc) {
  try { fs.rmSync(thuMuc, { recursive: true, force: true }); } catch (e) { /* thư mục tạm, bỏ qua */ }
}

// Chạy node --test như npm test; trả { tests, pass, fail, hong: [tên test lỗi] }.
export function chayTest(thuMuc) {
  const tuyChon = { cwd: thuMuc, encoding: 'utf8', timeout: 120000, env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } };
  let r = spawnSync(process.execPath, ['--test', '--test-reporter=tap'], tuyChon);
  if (/bad option|unknown option/i.test(r.stderr || '')) r = spawnSync(process.execPath, ['--test'], tuyChon);
  const ra = (r.stdout || '') + (r.stderr || '');
  const so = ten => {
    const m = ra.match(new RegExp(`^\\s*(?:#|ℹ)\\s*${ten}\\s+(\\d+)`, 'm'));
    return m ? Number(m[1]) : null;
  };
  const hong = [...ra.matchAll(/^not ok \d+ - (.*)$/gm)].map(m => m[1].trim());
  return { tests: so('tests'), pass: so('pass'), fail: so('fail'), hong, ra };
}

// Phần mà một test thuộc về, theo tên test ("phần B: ..."); test cũ của ứng dụng không có tiền tố.
function phanCuaTest(ten) {
  const m = khongDau(ten).match(/^phan\s+([abcd])\b/);
  return m ? m[1].toUpperCase() : '';
}

// ----- Đọc nhật ký -----

function tachO(dong) {
  const s = dong.trim().replace(/^\|/, '').replace(/\|$/, '');
  return s.split('|').map(o => o.trim());
}

function boDauMa(chu) {
  return String(chu).replace(/`/g, '').trim();
}

export function docNhatKy(noiDung) {
  const dong = chuan(noiDung).split('\n');
  const kq = { coBang: false, thieuCot: [...COT], hang: [], yeuCau: {} };
  const iDau = dong.findIndex(d => d.trim().startsWith('|') && tachO(d).some(o => khongDau(boDauMa(o)) === 'phan')
    && tachO(d).some(o => khongDau(boDauMa(o)) === 'luot'));
  if (iDau >= 0) {
    kq.coBang = true;
    const dauCot = tachO(dong[iDau]).map(o => khongDau(boDauMa(o)));
    kq.thieuCot = COT.filter(c => !dauCot.includes(khongDau(c)));
    for (let i = iDau + 1; i < dong.length && dong[i].trim().startsWith('|'); i++) {
      const o = tachO(dong[i]);
      if (o.every(x => /^:?-{2,}:?$/.test(x) || x === '')) continue;
      const hang = {};
      COT.forEach(c => {
        const j = dauCot.indexOf(khongDau(c));
        hang[c] = j >= 0 && j < o.length ? o[j] : '';
      });
      hang.phan = boDauMa(hang['Phần']).toUpperCase();
      if (PHAN.includes(hang.phan)) kq.hang.push(hang);
    }
  }
  // Mục "Yêu cầu đã gửi": ### Lượt n
  let luot = null;
  let trongMuc = false;
  for (const d of dong) {
    if (/^##\s/.test(d)) {
      trongMuc = khongDau(d).includes('yeu cau da gui');
      luot = null;
      continue;
    }
    if (!trongMuc) continue;
    const m = d.match(/^###\s+(.*)$/);
    if (m) {
      const so = khongDau(m[1]).match(/^luot\s+(\d+)/);
      luot = so ? Number(so[1]) : null;
      if (luot !== null) kq.yeuCau[luot] = '';
      continue;
    }
    if (luot !== null) kq.yeuCau[luot] += d + '\n';
  }
  return kq;
}

const CHE_DO = ['hoi truoc', 'manual', 'tu nhan sua file', 'acceptedits', 'lap ke hoach', 'plan', 'auto', 'khong dung agent'];
export function khongDungAgent(hang) {
  return khongDau(hang['Chế độ']).includes('khong dung agent');
}
export function quyetDinh(hang) {
  const q = khongDau(boDauMa(hang['Quyết định']));
  if (q === 'giu') return 'Giữ';
  if (q === 'sua') return 'Sửa';
  if (q === 'quay lui') return 'Quay lui';
  return null;
}
export function soTest(chu) {
  const lay = ten => {
    const m = String(chu).match(new RegExp(`${ten}\\D{0,3}(\\d+)`, 'i'));
    return m ? Number(m[1]) : null;
  };
  const kq = { tests: lay('tests'), pass: lay('pass'), fail: lay('fail') };
  return kq.tests === null || kq.pass === null || kq.fail === null ? null : kq;
}
export function phanGiai(repo, ma) {
  const s = boDauMa(ma);
  if (!/^[0-9a-f]{7,40}$/i.test(s)) return null;
  const r = git(['rev-parse', '--verify', '--quiet', `${s}^{commit}`], repo);
  return r.ma === 0 ? r.out.trim() : null;
}

// ----- Bộ kiểm -----

export function taoBaiKiem(tieuDe) {
  const muc = [];
  console.log(tieuDe);
  return {
    muc(ten, dat, chiTiet) {
      muc.push({ ten, dat: Boolean(dat) });
      console.log((dat ? '  Đạt      ' : '  Chưa đạt ') + ten + (!dat && chiTiet ? `\n             ${chiTiet}` : ''));
      return Boolean(dat);
    },
    ketLuan() {
      const dat = muc.filter(m => m.dat).length;
      console.log(`Kết quả: ${dat}/${muc.length} mục đạt`);
      process.exitCode = dat === muc.length ? 0 : 1;
      return { dat, tong: muc.length, muc };
    },
  };
}

// Các commit của từng phần, theo thứ tự.
export function commitTheoPhan(lichSu) {
  const kq = { A: [], B: [], C: [], D: [] };
  lichSu.forEach(c => c.phan.forEach(p => kq[p].push(c)));
  return kq;
}

export function kiemCongKhai(repo) {
  const k = taoBaiKiem(`Bài thực hành về nhà Session 02 - ${repo}`);
  if (!k.muc('Thư mục bài là một repo git', laRepo(repo),
    'Chưa có repo: trong thư mục todo-sprint chạy git init, rồi commit toàn bộ tệp phát trước khi giao phần A.')) {
    return k.ketLuan();
  }
  const lichSu = docLichSu(repo);
  if (!k.muc('Repo đã có commit', lichSu.length > 0, 'Chưa có commit nào.')) return k.ketLuan();
  const goc = lichSu[0];

  // 1. Commit đầu là tệp phát.
  const tepGoc = tepTaiCommit(repo, goc.hash);
  const lechGoc = Object.keys(TEP_PHAT).filter(t => {
    const nd = noiDungTaiCommit(repo, goc.hash, t);
    return nd === null || bam(nd) !== TEP_PHAT[t];
  }).concat(tepGoc.filter(t => !(t in TEP_PHAT)));
  k.muc('Commit đầu tiên đúng như tệp phát (điểm lưu trước khi giao phần A)', lechGoc.length === 0,
    'Khác tệp phát: ' + lechGoc.join(', ') + '. Commit đầu phải có trước mọi thay đổi của agent.');

  // 2. Commit riêng cho từng phần, theo thứ tự.
  const theoPhan = commitTheoPhan(lichSu);
  const thieu = PHAN.filter(p => theoPhan[p].length === 0);
  const gop = lichSu.filter(c => c.phan.length > 1);
  const thuTu = lichSu.filter(c => c.phan.length === 1).map(c => c.phan[0]);
  const dungThuTu = thuTu.every((p, i) => i === 0 || p >= thuTu[i - 1]);
  k.muc('Có commit riêng cho từng phần, tiêu đề bắt đầu bằng "Phần A" ... "Phần D", theo thứ tự A, B, C, D',
    thieu.length === 0 && gop.length === 0 && dungThuTu,
    [thieu.length ? 'Chưa có commit của phần ' + thieu.join(', ') : '',
      gop.length ? 'Một commit gộp nhiều phần: ' + gop.map(c => c.hash.slice(0, 7)).join(', ') : '',
      dungThuTu ? '' : 'Thứ tự các phần trong lịch sử: ' + thuTu.join(' ')].filter(Boolean).join('; '));

  // 3. Mỗi commit chỉ đổi tệp trong phạm vi.
  const viPham = [];
  lichSu.slice(1).forEach(c => {
    const choPhep = [NHAT_KY, ...c.phan.flatMap(p => PHAM_VI[p])];
    const ngoai = c.tep.filter(t => !choPhep.includes(t));
    if (ngoai.length) viPham.push(`${c.hash.slice(0, 7)} (${c.phan.length ? 'Phần ' + c.phan.join(', ') : 'không thuộc phần nào'}): ${ngoai.join(', ')}`);
  });
  k.muc('Mỗi commit chỉ đổi tệp trong phạm vi của phần đó (và nhat_ky.md)', viPham.length === 0, viPham.join('; '));

  // 4. Ở HEAD: tệp ngoài phạm vi còn nguyên, không thêm tệp.
  const head = lichSu[lichSu.length - 1].hash;
  const tepHead = tepTaiCommit(repo, head);
  const trongPhamVi = [NHAT_KY, ...Object.values(PHAM_VI).flat()];
  const doi = Object.keys(TEP_PHAT).filter(t => !trongPhamVi.includes(t)).filter(t => {
    const nd = noiDungTaiCommit(repo, head, t);
    return nd === null || bam(nd) !== TEP_PHAT[t];
  });
  const them = tepHead.filter(t => !(t in TEP_PHAT));
  const mat = Object.keys(TEP_PHAT).filter(t => !tepHead.includes(t));
  k.muc('Tệp test, package.json và các tệp ngoài phạm vi còn nguyên; không thêm, không xóa tệp',
    doi.length + them.length + mat.length === 0,
    [doi.length ? 'Đã đổi: ' + doi.join(', ') : '', them.length ? 'Tệp mới: ' + them.join(', ') : '',
      mat.length ? 'Đã xóa: ' + mat.join(', ') : ''].filter(Boolean).join('; '));

  // 5. Test qua rồi mới commit.
  const ketQuaCommit = {};
  const testTai = hash => {
    if (!ketQuaCommit[hash]) {
      const dir = xuatCommit(repo, hash);
      ketQuaCommit[hash] = chayTest(dir);
      xoaThuMuc(dir);
    }
    return ketQuaCommit[hash];
  };
  const doTruocCommit = [];
  lichSu.filter(c => c.phan.length).forEach(c => {
    const moi = c.phan.sort().slice(-1)[0];
    const t = testTai(c.hash);
    const hongCuaMinh = t.hong.filter(ten => { const p = phanCuaTest(ten); return p === '' || p <= moi; });
    if (t.tests !== SO_TEST || hongCuaMinh.length) {
      doTruocCommit.push(`${c.hash.slice(0, 7)} (Phần ${c.phan.join(', ')}): ` + (t.tests !== SO_TEST
        ? `chạy được ${t.tests === null ? 0 : t.tests}/${SO_TEST} test` : 'lỗi ' + hongCuaMinh.join(' | ')));
    }
  });
  k.muc('Test qua rồi mới commit: ở mỗi commit của phần, test của phần đó, các phần trước và test cũ đều qua',
    doTruocCommit.length === 0, doTruocCommit.join('; '));

  // 6. npm test ở thư mục làm việc.
  const t = chayTest(repo);
  k.muc(`npm test: ${SO_TEST} test, ${SO_TEST} qua, 0 lỗi`, t.tests === SO_TEST && t.pass === SO_TEST && t.fail === 0,
    `tests ${t.tests}, pass ${t.pass}, fail ${t.fail}` + (t.hong.length ? '. Lỗi: ' + t.hong.join(' | ') : ''));

  // 7. git status sạch.
  const st = git(['status', '--short'], repo).out.trim();
  k.muc('git status --short không in gì (mọi thay đổi đã commit)', st === '', st.split('\n').join(', '));

  // 8-13. Nhật ký.
  const duongNk = path.join(repo, NHAT_KY);
  const nk = docNhatKy(fs.existsSync(duongNk) ? fs.readFileSync(duongNk, 'utf8') : '');
  k.muc('nhat_ky.md có bảng nhật ký đủ 8 cột', nk.coBang && nk.thieuCot.length === 0,
    nk.coBang ? 'Thiếu cột: ' + nk.thieuCot.join(', ') : 'Không thấy bảng có cột Lượt và Phần trong nhat_ky.md.');

  const hangCua = p => nk.hang.filter(h => h.phan === p);
  const thieuHang = PHAN.filter(p => hangCua(p).length === 0);
  const dSai = hangCua('D').filter(h => !khongDungAgent(h));
  const soLuot = nk.hang.filter(h => !khongDungAgent(h)).map(h => boDauMa(h['Lượt']));
  const luotSai = soLuot.filter(s => !/^\d+$/.test(s));
  const luotTrung = soLuot.filter((s, i) => soLuot.indexOf(s) !== i);
  k.muc('Nhật ký có dòng cho phần A, B, C (mỗi lượt giao việc một dòng, đánh số) và một dòng phần D "Không dùng agent"',
    thieuHang.length === 0 && dSai.length === 0 && luotSai.length === 0 && luotTrung.length === 0,
    [thieuHang.length ? 'Chưa có dòng của phần ' + thieuHang.join(', ') : '',
      dSai.length ? 'Dòng phần D phải ghi Chế độ "Không dùng agent"' : '',
      luotSai.length ? 'Cột Lượt phải là số: ' + luotSai.join(', ') : '',
      luotTrung.length ? 'Lượt trùng số: ' + luotTrung.join(', ') : ''].filter(Boolean).join('; '));

  const hangThieu = nk.hang.map((h, i) => {
    const loi = [];
    if (!CHE_DO.some(c => khongDau(h['Chế độ']).includes(c))) loi.push('chế độ');
    if (!soTest(h['Kết quả npm test'])) loi.push('ba số tests, pass, fail');
    if (!quyetDinh(h)) loi.push('quyết định Giữ, Sửa hoặc Quay lui');
    if (boDauMa(h['Lý do và bằng chứng']).length < 10) loi.push('lý do và bằng chứng');
    return loi.length ? `dòng ${i + 1} (phần ${h.phan}) thiếu ${loi.join(', ')}` : '';
  }).filter(Boolean);
  k.muc('Mỗi dòng ghi đủ chế độ, ba số của npm test, quyết định (Giữ, Sửa, Quay lui), lý do và bằng chứng',
    nk.hang.length > 0 && hangThieu.length === 0, nk.hang.length ? hangThieu.join('; ') : 'Bảng chưa có dòng nào.');

  const lechCommit = [];
  PHAN.forEach(p => {
    const cs = theoPhan[p];
    const hs = hangCua(p);
    if (!cs.length || !hs.length) return;
    const truoc = cs[0].cha;
    const hopLe = [truoc, ...cs.map(c => c.hash)];
    hs.forEach((h, i) => {
      const ma = phanGiai(repo, h['Commit trước khi giao']);
      if (!ma) lechCommit.push(`phần ${p} dòng ${i + 1}: "${boDauMa(h['Commit trước khi giao'])}" không phải mã commit trong repo`);
      else if (i === 0 && ma !== truoc) lechCommit.push(`phần ${p} dòng đầu: ghi ${ma.slice(0, 7)}, nhưng commit ngay trước commit đầu của phần là ${truoc ? truoc.slice(0, 7) : '(không có)'}`);
      else if (!hopLe.includes(ma)) lechCommit.push(`phần ${p} dòng ${i + 1}: ${ma.slice(0, 7)} không phải điểm lưu của phần này`);
    });
  });
  k.muc('Cột "Commit trước khi giao" khớp lịch sử git (dòng đầu của mỗi phần là commit ngay trước commit đầu của phần)',
    nk.hang.length > 0 && lechCommit.length === 0, nk.hang.length ? lechCommit.join('; ') : 'Bảng chưa có dòng nào.');

  const lechSo = [];
  PHAN.forEach(p => {
    const hs = hangCua(p);
    const cs = theoPhan[p];
    if (!hs.length || !cs.length) return;
    const cuoi = hs[hs.length - 1];
    const q = quyetDinh(cuoi);
    if (q !== 'Giữ' && q !== 'Sửa') { lechSo.push(`phần ${p}: dòng cuối phải là Giữ hoặc Sửa`); return; }
    if (q !== 'Giữ') return;
    const ghi = soTest(cuoi['Kết quả npm test']);
    const that = testTai(cs[cs.length - 1].hash);
    if (!ghi || ghi.tests !== that.tests || ghi.pass !== that.pass || ghi.fail !== that.fail) {
      lechSo.push(`phần ${p}: ghi ${ghi ? `tests ${ghi.tests}, pass ${ghi.pass}, fail ${ghi.fail}` : '(không đọc được)'}; tại commit ${cs[cs.length - 1].hash.slice(0, 7)} chạy ra tests ${that.tests}, pass ${that.pass}, fail ${that.fail}`);
    }
  });
  k.muc('Lượt cuối của mỗi phần được nhận (Giữ hoặc Sửa); dòng Giữ ghi đúng số test chạy tại commit của phần',
    nk.hang.length > 0 && lechSo.length === 0, nk.hang.length ? lechSo.join('; ') : 'Bảng chưa có dòng nào.');

  const thieuYc = nk.hang.filter(h => !khongDungAgent(h)).map(h => boDauMa(h['Lượt'])).filter(s => /^\d+$/.test(s))
    .filter(s => (nk.yeuCau[Number(s)] || '').replace(/\s+/g, ' ').trim().length < 15);
  k.muc('Mục "Yêu cầu đã gửi" có nguyên văn yêu cầu của từng lượt (### Lượt n)', nk.hang.length > 0 && thieuYc.length === 0,
    nk.hang.length ? 'Chưa có hoặc quá ngắn: Lượt ' + thieuYc.join(', ') : 'Bảng chưa có dòng nào.');

  return k.ketLuan();
}

const laChayTrucTiep = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (laChayTrucTiep) {
  const thuMucBai = path.dirname(fileURLToPath(import.meta.url));
  const repo = path.resolve(process.argv[2] || path.join(thuMucBai, 'starter', 'todo-sprint'));
  if (!fs.existsSync(repo)) {
    console.log(`Không thấy ${repo}. Chạy lệnh trong thư mục bài, hoặc ghi đường dẫn repo sau lệnh.`);
    process.exit(2);
  }
  kiemCongKhai(repo);
}
