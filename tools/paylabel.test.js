'use strict';
/* 정산 화면 결제 표시. 가려진 카드는 개인 결제가 아니다.
   node tools/paylabel.test.js */
const { labelCard } = require('../tv2/paylabel.js');
const cards = ['2355'];
function eq(got, mark, label) {
  if (got.mark !== mark || got.label !== label) {
    console.error('표시가 다름', got, mark, label);
    process.exit(1);
  }
}
for (const card of [null, '', '****', '87**', '874*', '23*5']) {
  const got = labelCard({ payment: 'card', card_no: card }, cards, null);
  eq(got, 'unknown', '확인 안 됨');
  if (got.pay) { console.error('가려진 카드에 결제 방법이 들어감', card, got); process.exit(1); }
}
eq(labelCard({ payment: 'card', card_no: '9410-00**-****-8749' }, cards, null), 'own', '개인 결제');
eq(labelCard({ payment: 'card', card_no: '5531-47**-****-2355' }, cards, null), 'corp', '법인카드 2355로 확인됨');
eq(labelCard({ payment: 'card', card_no: '9410-00**-****-****', b6: 'corp' }, cards, null), 'corp', '법인카드 2355로 확인됨');
eq(labelCard({ payment: 'card', card_no: '****' }, cards, { card: '2355' }), 'corp', '법인카드 2355로 확인됨');
// 끝자리를 8749로 읽었어도 카드 알림이 법인카드이면 법인카드
eq(labelCard({ payment: 'card', card_no: '****-****-****-8749', c4: '8749' }, cards, { card: '2355' }), 'corp', '법인카드 2355로 확인됨');
console.log('ok');
