import * as requestModel from '../models/requestModel.js';
import { validateStatusUpdate } from '../utils/validators.js';
import { clearErrors, showErrors } from '../views/authView.js';
import { renderRequestTable, renderStats, renderStatusFilter } from '../views/dashboardView.js';
import { $ } from '../views/dom.js';
import { toast } from '../views/layoutView.js';
import { initPage } from './pageController.js';

export async function initDashboard() {
  if (!(await initPage({ role: 'staff' }))) return;

  const state = { status: '', q: '' };
  const statsEl = $('#stats');
  const tbody = $('#request-table');
  const search = $('#search');
  const filter = $('#status-filter');
  const dialog = $('#reject-dialog');
  const rejectForm = $('#reject-form');
  let rejectingId = null;

  renderStatusFilter(filter);

  async function load() {
    try {
      const [stats, requests] = await Promise.all([requestModel.getStats(), requestModel.listAll(state)]);
      renderStats(statsEl, stats, state.status);
      renderRequestTable(tbody, requests);
      filter.value = state.status;
    } catch (error) {
      toast(error.message, 'error');
    }
  }

  async function changeStatus(id, status, reason = '') {
    try {
      await requestModel.updateStatus(id, status, reason);
      toast(`Request marked ${status}.`);
      await load();
      return true;
    } catch (error) {
      if (error.errors) showErrors(rejectForm, error.errors);
      else toast(error.message, 'error');
      return false;
    }
  }

  statsEl.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-status]');
    if (!tile) return;
    state.status = tile.dataset.status;
    load();
  });

  filter.addEventListener('change', () => { state.status = filter.value; load(); });

  let timer;
  search.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.q = search.value.trim(); load(); }, 300);
  });

  tbody.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-id]');
    if (!button) return;
    const { id, status } = button.dataset;
    if (status === 'Rejected') {
      rejectingId = id;
      rejectForm.reset();
      clearErrors(rejectForm);
      dialog.showModal();
    } else {
      changeStatus(id, status);
    }
  });

  $('#reject-cancel').addEventListener('click', () => dialog.close());
  rejectForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors(rejectForm);
    const { valid, errors, values } = validateStatusUpdate({
      status: 'Rejected',
      rejectionReason: rejectForm.elements.rejectionReason.value,
    });
    if (!valid) return showErrors(rejectForm, errors);
    if (await changeStatus(rejectingId, 'Rejected', values.rejectionReason)) dialog.close();
  });

  load();
}
