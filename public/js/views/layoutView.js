import { $, esc } from './dom.js';

export function renderNav(user, onLogout) {
  const current = location.pathname.split('/').pop() || 'index.html';
  const link = (href, label) =>
    `<a href="${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a>`;

  let links = '';
  if (!user) links = link('login.html', 'Log in') + link('register.html', 'Register');
  else if (user.role === 'staff') links = link('staff.html', 'Dashboard');
  else links = link('request-form.html', 'New request') + link('my-requests.html', 'My requests');

  const account = user
    ? `<span class="nav-user">${esc(user.fullName)}</span><button type="button" id="logout-button">Log out</button>`
    : '';

  $('#site-header').innerHTML = `
    <a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">e</span>eBarangay</a>
    <nav class="nav" aria-label="Main">${links}${account}</nav>`;
  $('#logout-button')?.addEventListener('click', onLogout);
}

export function toast(message, type = 'info') {
  const region = $('#toast-region');
  const item = document.createElement('div');
  item.className = `toast ${type}`;
  item.textContent = message;
  region.append(item);
  setTimeout(() => item.remove(), 4500);
}
