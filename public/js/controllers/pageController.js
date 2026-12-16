import * as authModel from '../models/authModel.js';
import { renderNav, toast } from '../views/layoutView.js';

/**
 * Runs on every page: loads the user, enforces access rules, draws the nav.
 * Returns the user (or null), or undefined if the page is redirecting away.
 */
export async function initPage({ role = null, guestOnly = false } = {}) {
  let user = null;
  try {
    user = await authModel.getCurrentUser();
  } catch {
    toast('Cannot reach the server. Is it running?', 'error');
  }

  if ((guestOnly && user) || (role && user && user.role !== role)) {
    location.replace(authModel.homeFor(user));
    return undefined;
  }
  if (role && !user) {
    location.replace('login.html');
    return undefined;
  }

  renderNav(user, async () => {
    try { await authModel.logout(); } finally { location.href = 'index.html'; }
  });
  return user;
}
