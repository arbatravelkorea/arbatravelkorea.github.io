/* ATK 공통 인쇄 버튼 — 카카오톡·앱 안 브라우저는 window.print()가 막혀서 바깥 브라우저로 열어 인쇄 (2026-12-21) */
/* 2026-12-21 김민정: 카카오톡 안 브라우저는 인쇄(window.print)가 막혀 버튼이 반응 없음 → 바깥 브라우저(크롬·사파리)로 열어서 인쇄 */
function atkPrint(){
  var ua=navigator.userAgent||'', u=location.href;
  if(/KAKAOTALK/i.test(ua)){ alert('카카오톡 안에서는 인쇄가 안 됩니다.\n크롬·사파리로 다시 열리면 인쇄 버튼을 한 번 더 눌러 주세요.'); location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(u); return; }
  if(/Android/i.test(ua) && /; wv\)|NAVER|Line\/|Instagram|FBAN|FBAV|DaumApps|whale\/.*inapp/i.test(ua)){ alert('이 앱 안에서는 인쇄가 안 됩니다. 크롬으로 다시 열리면 인쇄 버튼을 한 번 더 눌러 주세요.'); location.href='intent://'+u.replace(/^https?:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;end'; return; }
  if(/iPhone|iPad/i.test(ua) && /NAVER|Line\/|Instagram|FBAN|FBAV|DaumApps/i.test(ua)){ alert('이 앱 안에서는 인쇄가 안 됩니다. 오른쪽 아래(또는 위) 메뉴에서 \'Safari로 열기\'를 누른 뒤 인쇄 버튼을 눌러 주세요.'); return; }
  window.print();
}
