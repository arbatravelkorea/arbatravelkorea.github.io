// 해마다 바뀌는 개장·축제 날짜. 보도자료·공지를 확인해 고친다. 매주 확인하는 예약 작업은 MOON 승인 대기 (12/29).
// ski: from~to 는 확인된 운영 기간, sure:false 는 폐장일이 아직 발표 전, open:false 는 임시 휴장. fest: 확정 발표된 기간만 넣는다.
window.LIVE = {
  checked: '2026-12-29',
  ski: {
    vivaldi:   {name:'Vivaldi Park', from:'2026-11-27', to:'2027-03-01', sure:true,  open:true},
    yongpyong: {name:'Yongpyong',    from:'2026-11-22', to:'2027-03-01', sure:false, open:true}
  },
  fest: {
    hwacheon: {name:'Hwacheon Sancheoneo Ice Festival', from:'2027-01-09', to:'2027-01-31'}
  }
};
