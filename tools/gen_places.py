# 관광지 설명·사진 목록(car/places.js)을 만든다. 실행: python3 tools/gen_places.py (저장소 맨 위에서)
import hashlib,urllib.parse,json
WM='https://thumb.wikimedia.org/wikipedia/commons/thumb/'
def u(f,orig=False):
    n=f.replace(' ','_'); h=hashlib.md5(n.encode()).hexdigest(); q=urllib.parse.quote(n)
    return (f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{q}" if orig else f"{WM}{h[0]}/{h[:2]}/{q}/500px-{q}")
P=[
('Gyeongbokgung Palace','The main royal palace. Hanbok photos and the guard ceremony.','광화문 월대.jpg','Seoul Tourism Archive','KOGL Type 1'),
('Bukchon Hanok Village','Hillside lanes of traditional Korean houses.','Bukchon Hanok Village 01.jpg','Bgag','CC0'),
('Ikseon-dong Hanok Village','Old hanok lanes turned into cafes and small shops.','View of Ikseon-dong from National Tax Service Jongno District Office.jpg','오모군','CC BY 3.0'),
('Insadong','Tea houses, crafts and Korean souvenirs.','Insa-dong 인사동 October 1 2020 20.jpg','S h y numis','CC BY-SA 4.0'),
('N Seoul Tower','City views from Namsan hill, love locks, cable car.','N Seoul Tower view 2.jpg','kallerna','CC BY-SA 4.0'),
('Myeongdong','Cosmetics, fashion and evening street stalls.','명동8길 거리 (2020.03).jpg','Seoul Research Data Service','KOGL Type 1'),
('Namdaemun Market','A large old market for souvenirs and accessories.','남대문 중앙로의 이동식 노점.jpg','Seoul Museum of History','KOGL Type 1'),
('Lotte World','Indoor and outdoor theme park in Jamsil.',None,'',''),
('Lotte World Tower','The tallest building in Korea, with the Seoul Sky deck.','View of Seokchon Lake.jpg','Simon Williams-Im','CC BY 2.0'),
('Starfield COEX Library','The tall bookshelves from many Korean photos.','Starfield Library.jpg','Republic of Korea','CC BY-SA 4.0'),
('Hongdae','Street performers, fashion and young Seoul.','Street hongdae Seoul.jpg','U0894629','CC BY-SA 4.0'),
('Seongsu','Pop-up stores and cafes in old factories.','Seoul, Seongdong District, Seongsu (Yeonmujang-gil).jpg','Dr. Thomas Liptak','CC BY-SA 4.0'),
('Dongdaemun','Night shopping malls next to the DDP building.',None,'',''),
('Cheonggyecheon Stream','A walk along the water in the city centre.','Cheonggyecheon stream at sunrise with trees in Seoul.jpg','Basile Morin','CC BY-SA 4.0'),
('Itaewon mosque','Seoul Central Mosque, with halal food all around it.',None,'',''),
('Han River','Riverside parks, best near sunset.',None,'',''),
('Everland','The biggest theme park in Korea: rides, safari, gardens.','T Express Everland Resort.jpg','Jeremy Thompson','Public domain'),
('Suwon Hwaseong Fortress','An 18th-century fortress wall, a UNESCO site.','Hwaseong Fortress, Suwon, Gyeonggi-do, Republic of Korea (2).jpg','Lance Vanlewen','CC BY-SA 4.0'),
('Korean Folk Village','Old village houses, crafts and folk shows.','Korea Yongin Folk Village.jpg','ChenGui','CC BY-SA 4.0'),
('Paju DMZ','The border area. Bring your passport; closed on some days.',None,'',''),
('Imjingak Park','Peace park and freedom bridge beside the border.','Imjingak 001.jpg','Rbtjd0201','Public domain'),
('Paju outlets','Premium outlet shopping on the way back to Seoul.',None,'',''),
('Incheon Chinatown','Red gates, old streets and the fairy-tale village.','Chinatown, incheon 20230430 002.jpg','Mobius6','CC BY-SA 4.0'),
('Wolmido','Seaside walk with a small amusement park.','Walmido promenade.jpg','Goodwillgames','CC BY-SA 4.0'),
('Songdo Central Park','A canal park between glass towers.','Central Park Lake, Songdo IBD.jpg','Ken Eckert','CC BY-SA 4.0'),
('Ganghwa Island','Temples, sea views and old forts, further out.','Ganghwa1.jpg','Davidinkorea','Public domain'),
('Nami Island','Tree lanes on a river island, known from Winter Sonata.','Nami Island.JPG','author on the file page','CC BY-SA 3.0'),
('Petite France','A small French-style village above the lake.','Petite France Korea 01.jpg','bandalgom','CC BY 2.0'),
('Garden of Morning Calm','Large gardens, with night lights in winter.','The Garden of Morning Calm, Sumogwon-ro, Sang-myeon, Gapyeong-gun, Gyeonggi-do.jpg','Sainirk1997','CC BY-SA 3.0'),
('Rail bike','Pedal along an old railway line by the river.',None,'',''),
('Pocheon Art Valley','A green lake between granite cliffs in an old quarry.','Art Valley In Korea (65750913).jpeg','Sakku Cat','CC BY 3.0'),
('Herb Island','Herb garden and shops, with lights in the evening.','Korea-Pocheon-Herb Island-Sunflower an others-01.jpg','Jinho Jung','CC BY-SA 2.0'),
('Alpaca World','Walk with alpacas and feed them on a forest farm.',None,'',''),
('Legoland Korea','LEGO theme park on an island in Chuncheon.',None,'',''),
('Chuncheon','Lake city, known for its dakgalbi restaurants.','Panoramic view of Chuncheon City.jpg','Academy of Korean Studies','KOGL Type 1'),
('Hwacheon Sancheoneo Ice Festival','Ice fishing for trout on a frozen river.','Hwacheon Sancheoneo Ice Festival 01 (52620586388).jpg','Republic of Korea','CC BY-SA 2.0'),
('Vivaldi Park ski resort','Ski and snowboard slopes, lessons and rental.',None,'',''),
('Snowyland','Sledding and snow play at Vivaldi Park, no skiing needed.',None,'',''),
('Yongpyong ski resort','A big ski resort with a gondola to the top.','Winter 2014 Candidate City- PyeongChang Dragon Valley ski resort.jpg','ATR1992','CC BY-SA 3.0','o'),
('Daegwallyeong sheep farm','Sheep, hay feeding and hill views.','Daegwallyeong sheep farm2.jpg','Taehoon Kang','CC BY 2.0'),
('Gyeongpo Beach','A long sandy beach with a pine forest.','Gyeongpo Beach 20220502 023.jpg','Mobius6','CC BY-SA 4.0'),
('Jumunjin','Harbour market and the BTS bus stop nearby.','Korea-Gangneung-Jumunjin Harbor-01.jpg','parhessiastes','CC BY-SA 2.0'),
('Mt. Seorak cable car','Cable car up to the rocky peaks.','Dinosaur Ridge of Seoraksan.jpg','Taewangkorea','CC BY-SA 4.0'),
('Sokcho','Harbour town with a big market, next to Mt. Seorak.','Geumgang Bridge, Sokcho 02.jpg','Bernard Gagnon','CC0'),
('Jeonju Hanok Village','Hundreds of hanok roofs, hanbok photos and snacks.','Jeonju Hanok Maeul 01.jpg','Bernard Gagnon','CC0'),
('Gyeonggijeon Shrine','A royal shrine inside the hanok village.',None,'',''),
('Nambu Market','Old market beside the hanok village.',None,'',''),
('Gamcheon Culture Village','Colourful houses stacked on a hillside.','Gamcheon Houses, 2024.jpg','Bl00dnFl4mes','CC BY-SA 4.0'),
('Haeundae','The best-known beach in Busan.','Haeundae Beach May 2024.jpg','Brit in Seoul','CC BY-SA 4.0'),
('Haedong Yonggungsa Temple','A temple on the rocks by the sea.','해동용궁사 사찰 전경.jpg','박혜민','CC BY-SA 3.0'),
('Jagalchi Market','The big fish market of Busan.','Jagalchi Market 20200523 019.jpg','Mobius6','CC BY-SA 4.0'),
('Blueline Park','Beach train and sky capsule along the coast.',None,'',''),
('Gwangalli','Beach with the Gwangan Bridge, bright at night.','Gwangalli Beach.jpg','Chelsea Hicks','CC BY 2.0'),
('Yongduam Rock','Dragon-head rock on the coast near the airport.','Jeju YongdaumRock.JPG','Paul Evans','CC BY-SA 3.0'),
('Dongmun Market','Oranges, snacks and gifts in Jeju city.','Jeju dongmun market 1.JPG','thddbwnd','CC BY 3.0'),
('Iho Tewoo beach','Beach with the red and white horse lighthouses.','Iho Tewoo Beach 04.jpg','Grapesurgeon','CC BY-SA 4.0'),
('Mysterious Road','The road where cars seem to roll uphill.',None,'',''),
('Hamdeok beach','Clear shallow water and white sand.','Jeju Hamdeok Beach.jpg','Thddbwnd','CC BY-SA 3.0'),
('Seongsan Ilchulbong','The crater by the sea, a UNESCO site.','Seongsan Ilchulbong from the air.jpg','Korea.net','CC BY-SA 2.0'),
('Seopjikoji','Coastal walk with a lighthouse.','Jeju Island Seopjikoji.jpg','Engin Cukuroglu','CC BY-SA 4.0'),
('Seongeup Folk Village','Thatched Jeju houses, still lived in. Hanbok photos.','Seongeup Historic Village.jpg','Trainholic','CC BY-SA 4.0'),
('Udo ferry port','Ferry to Udo island off Seongsan. Allow half a day or more.','Udo Beach.jpg','Morales9199','CC BY-SA 3.0'),
('Gimnyeong beach','A quiet beach with very blue water.',None,'',''),
('Cheonjeyeon Falls','Three waterfalls in a green valley.','Jeju Island Cheonjeyeon Waterfalls.jpg','Engin Cukuroglu','CC BY-SA 4.0'),
('Jungmun','Resort area on the south coast: beach, cliffs and museums.',None,'',''),
('Seogwipo Olle Market','Local food market in Seogwipo.',None,'',''),
('Tangerine picking (Nov to Feb)','Pick your own Jeju tangerines at a farm.','Jejuolle-route-07(4).jpg','Jeju Olle Foundation','CC BY-SA 4.0'),
('Alpensia','Resort of the 2018 Winter Olympics.',None,'',''),
# 2026-12-29 제주 추가. 새 장소는 반드시 이 아래 맨 끝에 붙인다: 손님 플랜 링크가 장소를 이 목록의 순서 번호로 적는다.
('Yongyeon Pond','Green pool in a lava gorge with a hanging bridge, next to Yongduam.',None,'',''),
('Saryeoni Forest Trail','Flat walk under tall cedar trees.',None,'',''),
('Aewol cafe street','Sea-view cafes on the north-west coast, 30 minutes from Jeju city.','Aewol in Jeju island.jpg','Jeong seolah','CC0'),
('Osulloc Tea Museum','Green tea fields, tea desserts and Innisfree Jeju House next door.','Osulloc Tea Museum & Fields, Jeju.jpg','Matt Kieffer','CC BY-SA 2.0'),
('Camellia Hill','Large garden: camellias in winter, hydrangeas in summer. Photo spots.','Waterfall, Camellia Hill, Jeju (폭포, 제주 카멜리아힐) - panoramio.jpg','골뱅이','CC BY-SA 3.0'),
('Yongmeori Coast','Layered sea cliffs you walk along. Closed at high tide or in rough sea.','Yongmeori Coast.jpg','Bernard Gagnon','CC0'),
('Sanbangsan','Bell-shaped mountain above the coast, canola fields in spring.','Sanbangsan Mountain 01.jpg','Bernard Gagnon','CC0'),
('Jusangjeolli Cliff','Black six-sided lava columns where the waves break.','Daepo Jusangjeolli Cliff 04.jpg','Bernard Gagnon','CC0'),
('Jeongbang Falls','A waterfall that drops straight onto the shore.','Jeongbang 1 Jeju Island 제주도.jpg','Justin De La Ornellas','CC BY 2.0'),
('Saebyeol Oreum','Grassy volcanic hill, silver grass in autumn. Short steep climb.','Saebyeol Oreum 04.jpg','Grapesurgeon','CC BY-SA 4.0'),
('Hyeopjae beach','White sand and emerald water facing Biyangdo island.','Hyeopjae Beach.jpg','Naturehead','CC BY-SA 3.0'),
('Aqua Planet Jeju','One of the largest aquariums in Asia, beside Seopjikoji. Good in rain.','Hanwha Aquaplanet Jeju Island Entrance.JPG','Camodr25','CC BY-SA 4.0'),
# 아래 카페는 화면에서 뺐다(12/29 09:55 MOON: 관광지가 아님). 번호가 밀리지 않게 줄은 남긴다.
('Sea-view cafe near Seopjikoji','Coffee facing the sea and Seongsan peak. We suggest one that is open that day.',None,'',''),
('Woljeongri beach cafes','A row of cafes facing a turquoise beach.','Jeju woljeongri beach 1.jpg','Sgroey','CC BY-SA 4.0'),
('Bijarim Forest','Easy loop walk through very old nutmeg trees.','제주 비자림 Jeju Bijarim-cropped.jpg','TKostolany','CC BY-SA 4.0'),
('Sangumburi silver grass (Oct to Nov)','Silver grass moving like waves around a wide crater. Only in October and November.','Silver Grass, Sangumburi, Jeju (억새, 제주 산굼부리) - panoramio (1).jpg','골뱅이','CC BY-SA 3.0'),
]
# 종류: 목록이 길 때 탭으로 나눈다. sight 볼거리 · nature 자연 · fun 가족·체험 · cafe 카페·거리 · shop 시장·쇼핑
C=dict(sight='Gyeongbokgung Palace|Bukchon Hanok Village|N Seoul Tower|Lotte World Tower|Starfield COEX Library|Itaewon mosque|Yongduam Rock|Seongsan Ilchulbong|Seongeup Folk Village',
 nature='Cheonggyecheon Stream|Han River|Yongyeon Pond|Saryeoni Forest Trail|Iho Tewoo beach|Hamdeok beach|Seopjikoji|Udo ferry port|Gimnyeong beach|Bijarim Forest|Sangumburi silver grass (Oct to Nov)|Cheonjeyeon Falls|Jungmun|Yongmeori Coast|Sanbangsan|Jusangjeolli Cliff|Jeongbang Falls|Saebyeol Oreum|Hyeopjae beach|Camellia Hill',
 fun='Lotte World|Mysterious Road|Aqua Planet Jeju|Tangerine picking (Nov to Feb)',
 cafe='Ikseon-dong Hanok Village|Hongdae|Seongsu|Aewol cafe street|Sea-view cafe near Seopjikoji|Woljeongri beach cafes|Osulloc Tea Museum',
 shop='Insadong|Myeongdong|Namdaemun Market|Dongdaemun|Dongmun Market|Seogwipo Olle Market')
CAT={n:c for c,v in C.items() for n in v.split('|')}

o={}
for r in P:
    n,d,f,by,lic=r[:5]; o[n]={'d':d}
    if n in CAT: o[n]['c']=CAT[n]
    if f: o[n].update(u=u(f,len(r)>5),by=by,lic=lic,p='https://commons.wikimedia.org/wiki/File:'+urllib.parse.quote(f.replace(' ','_')))
open('car/places.js','w').write('// 관광지 한 줄 설명과 사진. 사진은 위키미디어 공개 사진이라 출처(by, lic)를 페이지 아래에 꼭 표시한다. 사진 없는 곳은 설명만 나온다.\nwindow.PLACES = '+json.dumps(o,ensure_ascii=False,indent=0).replace('\n',' ').replace('}, "','},\n"')+';\n')
print(len(o),sum('u' in x for x in o.values()))
missing=[n for n in CAT if n not in o]; assert not missing, missing
print('car/places.js', len(o))
