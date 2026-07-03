// =============================================================================
// グローバルナビ（SPハンバーガーメニュー）
// =============================================================================
function initNav() {
  const toggle = document.querySelector('.nav__toggle');
  const nav = document.querySelector('.nav__menu');

  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.classList.toggle('is-open', open);
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('is-nav-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  };

  toggle.addEventListener('click', () => {
    setOpen(!toggle.classList.contains('is-open'));
  });

  // メニュー内のリンクを押したら閉じる
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  // PC幅に戻ったら状態をリセット
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) setOpen(false);
  });
}

// =============================================================================
// 予約フォーム（状態管理・モック送信）
// プラン/日付/時間/人数/連絡先を state として保持し、変更のたびにサマリーと
// 送信ボタンの有効・無効を再計算する。実際の送信処理は行わず、確認パネルに
// 差し替えるだけのモック。
// =============================================================================
function initReserveForm() {
  const root = document.querySelector('[data-reserve]');
  if (!root) return;

  const form = root.querySelector('[data-reserve-form]');
  const confirmPanel = root.querySelector('[data-reserve-confirm]');
  const planEls = Array.prototype.slice.call(root.querySelectorAll('[data-plan-id]'));
  const slotEls = Array.prototype.slice.call(root.querySelectorAll('[data-slot-id]'));
  const dateInput = root.querySelector('[data-date-input]');
  const peopleValueEl = root.querySelector('[data-people-value]');
  const decBtn = root.querySelector('[data-action="dec"]');
  const incBtn = root.querySelector('[data-action="inc"]');
  const nameInput = root.querySelector('[data-field="name"]');
  const emailInput = root.querySelector('[data-field="email"]');
  const memoInput = root.querySelector('[data-field="memo"]');
  const submitBtn = root.querySelector('[data-submit-btn]');

  const summaryPlanEl = root.querySelector('[data-summary-plan]');
  const summaryDateEl = root.querySelector('[data-summary-date]');
  const summarySlotEl = root.querySelector('[data-summary-slot]');
  const summaryPeopleEl = root.querySelector('[data-summary-people]');
  const summaryTotalEl = root.querySelector('[data-summary-total]');
  const summaryTextEl = root.querySelector('[data-summary-text]');

  const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
  const selectedPlanEl = () => planEls.find((el) => el.dataset.planId === state.planId);
  const selectedSlotEl = () => slotEls.find((el) => el.dataset.slotId === state.slotId);

  const state = {
    planId: (planEls.find((el) => el.classList.contains('is-selected')) || planEls[0] || {}).dataset
      ? (planEls.find((el) => el.classList.contains('is-selected')) || planEls[0]).dataset.planId
      : '',
    slotId: '',
    people: 2,
    date: '',
    name: '',
    email: '',
    memo: '',
    submitted: false,
  };

  const yen = (n) => '¥' + n.toLocaleString('en-US');

  const dateLabel = () => {
    if (!state.date) return '—';
    const d = new Date(state.date + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return '—';
    return `${d.getMonth() + 1}月${d.getDate()}日 (${WEEKDAYS[d.getDay()]})`;
  };

  const total = () => {
    const el = selectedPlanEl();
    if (!el) return 0;
    const unit = Number(el.dataset.planUnit);
    return el.dataset.planPer === 'group' ? unit : unit * state.people;
  };

  const render = () => {
    planEls.forEach((el) => {
      const active = el.dataset.planId === state.planId;
      el.classList.toggle('is-selected', active);
      el.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    slotEls.forEach((el) => {
      const active = el.dataset.slotId === state.slotId;
      el.classList.toggle('is-selected', active);
      el.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (peopleValueEl) peopleValueEl.textContent = state.people;
    if (decBtn) decBtn.disabled = state.people <= 1;
    if (incBtn) incBtn.disabled = state.people >= 6;

    const planEl = selectedPlanEl();
    const slotEl = selectedSlotEl();
    const planName = planEl ? planEl.dataset.planName : '—';
    const slotLabel = slotEl ? slotEl.dataset.slotLabel : '—';

    if (summaryPlanEl) summaryPlanEl.textContent = planName;
    if (summaryDateEl) summaryDateEl.textContent = dateLabel();
    if (summarySlotEl) summarySlotEl.textContent = slotLabel;
    if (summaryPeopleEl) summaryPeopleEl.textContent = `${state.people} 名`;
    if (summaryTotalEl) summaryTotalEl.textContent = yen(total());

    const ready = Boolean(state.date && state.slotId && state.name && state.email) && !state.submitted;
    if (submitBtn) {
      submitBtn.disabled = !ready;
      submitBtn.classList.toggle('is-ready', ready);
    }

    if (summaryTextEl) {
      summaryTextEl.textContent = `${planName} ／ ${dateLabel()} ${slotLabel} ／ ${state.people}名 ／ 合計 ${yen(total())}（目安）`;
    }
  };

  const bindChoice = (els, select) => {
    els.forEach((el) => {
      el.addEventListener('click', () => select(el));
      el.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          select(el);
        }
      });
    });
  };

  bindChoice(planEls, (el) => { state.planId = el.dataset.planId; render(); });
  bindChoice(slotEls, (el) => { state.slotId = el.dataset.slotId; render(); });

  if (decBtn) decBtn.addEventListener('click', () => { state.people = Math.max(1, state.people - 1); render(); });
  if (incBtn) incBtn.addEventListener('click', () => { state.people = Math.min(6, state.people + 1); render(); });

  if (dateInput) dateInput.addEventListener('change', (e) => { state.date = e.target.value; render(); });
  if (nameInput) nameInput.addEventListener('input', (e) => { state.name = e.target.value; render(); });
  if (emailInput) emailInput.addEventListener('input', (e) => { state.email = e.target.value; render(); });
  if (memoInput) memoInput.addEventListener('input', (e) => { state.memo = e.target.value; });

  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      if (submitBtn.disabled) return;
      state.submitted = true;
      render();
      if (form) form.hidden = true;
      if (confirmPanel) confirmPanel.hidden = false;
    });
  }

  render();
}

// =============================================================================
// スクロール連動フェードアップ（GSAP ScrollTrigger）
// `.reveal` を付けた要素が画面下から入ってくる際にフェードアップさせる。
// =============================================================================
function initScrollReveal() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // モーション抑制設定時はアニメーションさせない（最初から全表示）
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.from(el, {
      opacity: 0,
      y: 32,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        once: true,
      },
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initReserveForm();
  initScrollReveal();
});
