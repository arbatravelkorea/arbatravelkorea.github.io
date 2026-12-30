/* 영수증 결제 표시. 규칙은 atk-system 의 atk/settle.py label_receipt 와 같다.
   순서: 끝 4자리가 네 자리 모두 보임 → 앞 6자리(b6) → 카드 알림.
   가려지거나 못 읽은 번호는 개인 결제로 넣지 않고 확인 안 됨. 카드는 끝 4자리만 다룬다. */
(function (root) {
  function last4(x) {
    var cn = String((x && x.card_no) || '').replace(/[^0-9*]/g, '');
    var raw = cn ? cn.slice(-4) : String((x && x.c4) || '');
    return { raw: raw, digits: raw.replace(/\D/g, ''), full: /^\d{4}$/.test(raw) };
  }
  function labelCard(x, cards, feedHit) {
    cards = (cards || []).map(function (c) { return String(c).replace(/\D/g, '').slice(-4); }).filter(function (c) { return c.length === 4; });
    x = x || {};
    var L = last4(x), b6 = String(x.b6 || ''), c4, lab, hit;
    if (L.full && cards.indexOf(L.digits) >= 0) return { mark: 'corp', label: '법인카드 ' + L.digits + '로 확인됨', pay: 'card', c4: L.digits };
    if (b6 === 'corp' && !L.full) {
      c4 = cards.length === 1 ? cards[0] : '';
      lab = c4 ? '법인카드 ' + c4 + '로 확인됨' : '법인카드로 확인됨';
      return { mark: 'corp', label: lab, pay: 'card', c4: c4 };
    }
    hit = typeof feedHit === 'function' ? feedHit(x) : feedHit;
    if (hit && String(hit.card || '').slice(-4)) {
      c4 = String(hit.card).slice(-4);
      return { mark: 'corp', label: '법인카드 ' + c4 + '로 확인됨', pay: 'card', c4: c4 };
    }
    if (L.full && cards.length && cards.indexOf(L.digits) < 0) return { mark: 'own', label: '개인 결제', pay: 'own', c4: L.digits };
    return { mark: 'unknown', label: '확인 안 됨', pay: '', c4: '' };
  }
  root.atkLabelCard = labelCard;
  if (typeof module !== 'undefined' && module.exports) module.exports = { labelCard: labelCard };
})(typeof window !== 'undefined' ? window : global);
