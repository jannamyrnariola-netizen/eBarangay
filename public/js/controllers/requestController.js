import * as requestModel from '../models/requestModel.js';
import { validateRequestForm, calculateAge } from '../utils/validators.js';
import { computeFee, computeExpectedReleaseDate } from '../utils/fees.js';
import { clearErrors, readForm, setBusy, showErrors, showFormMessage } from '../views/authView.js';
import { $, esc } from '../views/dom.js';
import { toast } from '../views/layoutView.js';
import { renderDocList, renderFeePreview, renderTicketList, renderTypeOptions } from '../views/requestView.js';
import { initPage } from './pageController.js';

export async function initHome() {
  await initPage();
  try {
    renderDocList($('#doc-list'), await requestModel.getTypes());
  } catch {
    $('#doc-list').innerHTML = '<li class="muted">Documents could not be loaded right now.</li>';
  }
}

export async function initRequestForm() {
  const user = await initPage({ role: 'resident' });
  if (!user) return;

  const form = $('#request-form');
  const select = $('#requestTypeId');
  const preview = $('#fee-preview');
  let types = [];

  try {
    types = await requestModel.getTypes();
    renderTypeOptions(select, types);
  } catch (error) {
    showFormMessage(form, error.message);
  }

  select.addEventListener('change', () => {
    const type = types.find((item) => item.id === Number(select.value));
    if (!type) return renderFeePreview(preview, null);
    renderFeePreview(preview, {
      baseFee: type.fee,
      fee: computeFee(type.fee, calculateAge(user.birthdate)),
      expectedReleaseDate: computeExpectedReleaseDate(new Date(), type.processingDays),
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors(form);
    const { valid, errors, values } = validateRequestForm(readForm(form));
    if (!valid) return showErrors(form, errors);

    const button = $('button[type="submit"]', form);
    setBusy(button, true, 'Submitting...');
    try {
      await requestModel.createRequest(values);
      toast('Request submitted. You can track it here.');
      setTimeout(() => { location.href = 'my-requests.html'; }, 700);
    } catch (error) {
      if (error.errors) showErrors(form, error.errors);
      else showFormMessage(form, error.message);
      setBusy(button, false);
    }
  });
}

export async function initMyRequests() {
  if (!(await initPage({ role: 'resident' }))) return;
  const list = $('#request-list');

  async function load() {
    try {
      renderTicketList(list, await requestModel.listMine());
    } catch (error) {
      list.innerHTML = `<div class="empty"><p>${esc(error.message)}</p></div>`;
    }
  }

  list.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-cancel]');
    if (!button || !confirm('Cancel this request? This cannot be undone.')) return;
    try {
      await requestModel.cancelRequest(button.dataset.cancel);
      toast('Request cancelled.');
      load();
    } catch (error) {
      toast(error.message, 'error');
    }
  });

  load();
}
