const header = document.querySelector('[data-header]');
const menuToggle = document.querySelector('[data-menu-toggle]');
const mobileMenu = document.querySelector('[data-mobile-menu]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateHeader() {
  header?.classList.toggle('is-scrolled', window.scrollY > 24);
}

window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

function setMenu(open) {
  if (!menuToggle || !mobileMenu) return;
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  mobileMenu.hidden = !open;
  header?.classList.toggle('menu-open', open);
}

menuToggle?.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
});

mobileMenu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});

document.addEventListener('click', (event) => {
  if (header && !header.contains(event.target)) setMenu(false);
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 1023) setMenu(false);
}, { passive: true });

const requestForm = document.querySelector('[data-request-form]');
const result = document.querySelector('[data-request-result]');
const requestText = document.querySelector('[data-request-text]');
const copyButton = document.querySelector('[data-copy-request]');
const copyStatus = document.querySelector('[data-copy-status]');
const serviceSelect = requestForm?.elements.service;

const serviceLabels = {
  repair: 'Выездной ремонт спецтехники',
  rvd: 'Изготовление и замена РВД',
  diagnostics: 'Диагностика спецтехники перед покупкой'
};

function hideResult() {
  if (result) result.hidden = true;
  if (copyStatus) copyStatus.textContent = '';
}

// Service-card CTAs lead to the form and preselect the requested service.
document.querySelectorAll('[data-service-choice]').forEach((link) => {
  link.addEventListener('click', () => {
    if (serviceSelect) serviceSelect.value = link.dataset.serviceChoice;
    hideResult();
  });
});

requestForm?.querySelectorAll('input, textarea').forEach((field) => {
  field.addEventListener('input', () => field.setCustomValidity(''));
});

requestForm?.addEventListener('input', hideResult);
requestForm?.addEventListener('change', hideResult);

requestForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const requiredFields = [...requestForm.querySelectorAll('input[required], textarea[required]')];
  const blankField = requiredFields.find((field) => !field.value.trim());
  if (blankField) {
    blankField.setCustomValidity('Заполните это поле.');
    blankField.reportValidity();
    blankField.focus();
    return;
  }

  const data = new FormData(requestForm);
  const serviceKey = data.get('service');
  const serviceLabel = serviceLabels[serviceKey] || serviceLabels.repair;
  const message = [
    `Здравствуйте! Меня зовут ${data.get('name').trim()}.`,
    '',
    `Услуга: ${serviceLabel}`,
    `Техника: ${data.get('machine').trim()}`,
    `Место: ${data.get('location').trim()}`,
    '',
    `Задача: ${data.get('details').trim()}`
  ].join('\n');

  if (requestText) requestText.textContent = message;
  if (result) result.hidden = false;
  if (copyStatus) copyStatus.textContent = 'Заявка сформирована. Проверьте текст и скопируйте его.';

  result?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
});

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const helper = document.createElement('textarea');
  helper.value = text;
  helper.setAttribute('readonly', '');
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  const copied = document.execCommand('copy');
  helper.remove();
  if (!copied) throw new Error('Copy command was rejected');
}

copyButton?.addEventListener('click', async () => {
  const text = requestText?.textContent || '';
  if (!text) return;

  try {
    await copyText(text);
    if (copyStatus) copyStatus.textContent = 'Текст заявки скопирован.';
    copyButton.textContent = 'Скопировано';
    window.setTimeout(() => { copyButton.textContent = 'Скопировать текст'; }, 1800);
  } catch {
    if (copyStatus) copyStatus.textContent = 'Не удалось скопировать автоматически. Выделите текст выше и скопируйте вручную.';
    requestText?.focus();
  }
});
