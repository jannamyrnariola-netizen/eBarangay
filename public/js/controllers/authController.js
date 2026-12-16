import * as authModel from '../models/authModel.js';
import { validateLogin, validateRegistration } from '../utils/validators.js';
import { clearErrors, readForm, setBusy, showErrors, showFormMessage } from '../views/authView.js';
import { $ } from '../views/dom.js';
import { initPage } from './pageController.js';

async function submitAuthForm(form, validate, send) {
  clearErrors(form);
  const data = readForm(form);
  const { valid, errors } = validate(data);
  if (!valid) return showErrors(form, errors);

  const button = $('button[type="submit"]', form);
  setBusy(button, true);
  try {
    const user = await send(data);
    location.href = authModel.homeFor(user);
  } catch (error) {
    if (error.errors) showErrors(form, error.errors);
    else showFormMessage(form, error.message);
    setBusy(button, false);
  }
}

export async function initLogin() {
  if ((await initPage({ guestOnly: true })) === undefined) return;
  const form = $('#login-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitAuthForm(form, validateLogin, authModel.login);
  });
}

export async function initRegister() {
  if ((await initPage({ guestOnly: true })) === undefined) return;
  const form = $('#register-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submitAuthForm(form, validateRegistration, authModel.register);
  });
}
