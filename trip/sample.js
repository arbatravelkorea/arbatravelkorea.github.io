// Made-up booking for showing the two pages. Not a real guest, hotel or driver.
window.SAMPLE={sample:true,ref:'SAMPLE-01',guest:'Ms Aisyah',sign:'MS AISYAH',pax:{a:4,c:1,i:0},lug:{l:2,m:2,c:2},lang:'kr',over:20000,
 car:{en:'Hyundai Staria (9-seat)',ko:'스타리아 9인승'},driver:{en:'Mr. Kim',ko:'김○○',plate:'00가 0000'},
 days:[
 {d:'2027-01-16',region:'seoul',type:'charter',ref:'seoul',air:true,sign:true,flight:'MH66 06:30',meet:{tm:'06:30',en:'Incheon Airport, Terminal 1, arrivals',ko:'인천공항 T1 입국장'},hotel:'Sample Hotel Myeongdong',hotelKo:'샘플호텔 명동',addrKo:'서울 중구 ○○로 00'},
 {d:'2027-01-17',region:'seoul',type:'charter',ref:'nami',meet:{tm:'09:00',en:'Hotel lobby',ko:'호텔 로비'},hotel:'Sample Hotel Myeongdong',hotelKo:'샘플호텔 명동',addrKo:'서울 중구 ○○로 00',note:'Grandmother walks slowly',noteKo:'할머니가 천천히 걸으심'},
 {d:'2027-01-18',region:'seoul',type:'transfer',ref:'icnd',flight:'MH67 11:00',meet:{tm:'07:00',en:'Hotel lobby',ko:'호텔 로비'},hotel:'Sample Hotel Myeongdong',hotelKo:'샘플호텔 명동',addrKo:'서울 중구 ○○로 00'}]};
// Same booking with an English-speaking driving guide
window.SAMPLE_GUIDE=JSON.parse(JSON.stringify(window.SAMPLE));
(function(G){G.ref='SAMPLE-02';G.lang='en';G.over=30000;G.driver={en:'Mr. Lee',ko:'이○○',plate:'00나 0000'};
 G.days[0].walk={en:'Gyeongbokgung Palace, Namdaemun Market',ko:'경복궁, 남대문시장'};G.days[0].drop={en:'Myeongdong, Seongsu, N Seoul Tower',ko:'명동, 성수동, 남산타워'};
 G.days[1].walk={en:'None on this day',ko:'이날은 없음'};G.days[1].drop={en:'Nami Island',ko:'남이섬'};})(window.SAMPLE_GUIDE);
