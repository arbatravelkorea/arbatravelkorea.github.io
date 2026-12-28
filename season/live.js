// 스키장·축제 날짜. 겨울에는 tools/season_live.js 가 날마다 공식 페이지를 읽어 고친다 (GitHub Actions, 2026-12-29 MOON).
// ski: from~to 는 운영 기간, sure:false 는 폐장일이 아직 발표 전, open:false 는 임시 휴장. fest: 발표된 기간. 읽은 기록은 season/live_status.json.
window.LIVE = {
  "checked": "2026-12-29",
  "ski": {
    "vivaldi": {
      "name": "Vivaldi Park",
      "from": "2026-11-27",
      "to": "2027-03-01",
      "sure": true,
      "open": true
    },
    "yongpyong": {
      "name": "Yongpyong",
      "from": "2026-11-22",
      "to": "2027-03-01",
      "sure": false,
      "open": true
    }
  },
  "fest": {
    "hwacheon": {
      "name": "Hwacheon Sancheoneo Ice Festival",
      "from": "2027-01-09",
      "to": "2027-01-31"
    }
  }
};
