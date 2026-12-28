const test = require('node:test'), A = require('node:assert'), S = require('./season_live.js');
const L = () => ({checked: '2026-12-29', ski: {vivaldi: {name: 'Vivaldi Park', from: '2026-11-27', to: '2027-03-01', sure: true, open: true}, yongpyong: {name: 'Yongpyong', from: '2026-11-22', to: '2027-03-01', sure: false, open: true}}, fest: {hwacheon: {name: 'H', from: '2027-01-09', to: '2027-01-31'}}});
const board = (d, v) => `슬로프/리프트 현황\n슬로프 오픈 현황 (${d})\n초급 옐로우 ${v} CLOSE\n초급 뉴옐로우 CLOSE CLOSE\n중급 핑크 CLOSE CLOSE\n매표소 오픈현황\n종합 매표소 OPEN`;
test('비발디 운영기간', () => { A.deepEqual(S.vivaldiSeason('운영기간\n- 2026.11.27 ~ 2027.3.1\n운영시간'), {from: '2026-11-27', to: '2027-03-01'}); A.throws(() => S.vivaldiSeason('운영시간 09:00')); A.throws(() => S.vivaldiSeason('운영기간 2026.11.27 ~ 2028.3.1')); });
test('비발디 오늘 줄', () => {
  A.equal(S.vivaldiDay('12월 29일 (화)\n주간\n09:00 ~ 17:30\n12월 30일 (수)\n휴장', '2026-12-29'), true);
  A.equal(S.vivaldiDay('12월 29일 (화)\n휴장\n12월 30일 (수)\n주간\n09:00 ~ 17:30', '2026-12-29'), false);
  A.equal(S.vivaldiDay('12월 28일 (월)\n주간\n09:00 ~ 17:30\n심야\n미운영', '2026-12-28'), true);
  A.equal(S.vivaldiDay('12월 29일 (화)\n준비중 입니다.', '2026-12-29'), null); A.equal(S.vivaldiDay('', '2026-12-29'), null); });
test('용평 현황표', () => { A.equal(S.yongpyongOpen(board('2026-12-29', 'OPEN'), '2026-12-29'), true); A.equal(S.yongpyongOpen(board('2026-12-29', 'CLOSE'), '2026-12-29'), false);
  A.throws(() => S.yongpyongOpen(board('2026-09-14', 'OPEN'), '2026-12-29')); A.throws(() => S.yongpyongOpen('점검 중', '2026-12-29')); });
test('축제 기간', () => { A.deepEqual(S.festDates('얼음나라화천 산천어축제\n2027.01.09 ~ 2027.01.31'), {from: '2027-01-09', to: '2027-01-31'}); A.throws(() => S.festDates('홍천강 꽁꽁축제 2027.01.08~2027.01.24')); });
test('못 읽으면 그대로', () => A.deepEqual(S.apply(L(), {vivaldi: Error('x'), vivaldiDay: null, yongpyong: Error('x'), hwacheon: Error('x')}, '2026-12-29'), L()));
test('휴장·재개장', () => { let x = S.apply(L(), {vivaldiDay: false, yongpyong: false}, '2027-01-05'); A.equal(x.ski.vivaldi.open, false); A.equal(x.ski.yongpyong.open, false); x = S.apply(x, {vivaldiDay: true, yongpyong: true}, '2027-01-08'); A.deepEqual(x, L()); });
test('축제 연기는 받고 지난해 글은 안 받음', () => { A.equal(S.apply(L(), {hwacheon: {from: '2027-01-16', to: '2027-02-07'}}, '2027-01-05').fest.hwacheon.to, '2027-02-07'); A.deepEqual(S.apply(L(), {hwacheon: {from: '2026-01-10', to: '2026-02-01'}, vivaldi: {from: '2025-12-05', to: '2026-03-02'}}, '2026-12-29'), L()); });
test('새 시즌', () => { const x = S.apply(L(), {vivaldi: {from: '2027-11-26', to: '2028-03-05'}, yongpyong: true}, '2027-11-20'); A.equal(x.ski.vivaldi.from, '2027-11-26'); A.deepEqual([x.ski.yongpyong.from, x.ski.yongpyong.to, x.ski.yongpyong.sure], ['2027-11-20', '2028-03-01', false]); });
test('쓰고 다시 읽기', () => { const f = require('os').tmpdir() + '/live_t.js'; require('fs').writeFileSync(f, S.write(L())); A.deepEqual(S.read(f), L()); });
