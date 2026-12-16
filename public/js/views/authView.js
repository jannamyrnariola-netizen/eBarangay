import { $ } from './dom.js';

export const readForm = (form) => Object.fromEntries(new FormData(form));

export function clearErrors(form) {
  form.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
  form.querySelectorAll('.field.invalid').forEach((el) => el.classList.remove('invalid'));
  const message = $('#form-message', form);
  if (message) message.textContent = '';
}

export function showErrors(form, errors = {}) {
  Object.entries(errors).forEach(([name, text]) => {
    const target = $(`#${name}-error`, form);
    if (target) target.textContent = text;
    const input = form.elements[name];
    if (input) {
      input.closest('.field')?.classList.add('invalid');
      input.setAttribute('aria-describedby', `${name}-error`);
    }
  });
  const firstInvalid = form.querySelector('.field.invalid input, .field.invalid select, .field.invalid textarea');
  firstInvalid?.focus();
}

export function showFormMessage(form, text) {
  const message = $('#form-message', form);
  if (message) message.textContent = text;
}

export function setBusy(button, busy, busyLabel = 'Please wait...') {
  if (!button) return;
  if (busy) { button.dataset.label = button.textContent; button.textContent = busyLabel; }
  else if (button.dataset.label) button.textContent = button.dataset.label;
  button.disabled = busy;
}
