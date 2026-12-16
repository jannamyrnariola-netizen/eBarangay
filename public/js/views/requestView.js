import { esc } from './dom.js';
import { formatDate, formatDateTime, formatPeso } from '../utils/formatters.js';
import { PROGRESS_STEPS, getStatusClass } from '../utils/status.js';

export const statusChip = (status) => `<span class="chip ${getStatusClass(status)}">${esc(status)}</span>`;
export const referenceNumber = (id) => `eB-${String(id).padStart(5, '0')}`;

export function renderTypeOptions(select, types) {
  select.innerHTML = '<option value="">Choose a document</option>' +
    types.map((type) => `<option value="${type.id}">${esc(type.name)}</option>`).join('');
}

export function renderDocList(container, types) {
  container.innerHTML = types.map((type) => `
    <li>
      <h3>${esc(type.name)}</h3>
      <p class="muted">${esc(type.description)}</p>
      <p><span class="price">${type.fee > 0 ? formatPeso(type.fee) : 'Free'}</span> <span class="muted">&middot; ready in ${type.processingDays} working days</span></p>
    </li>`).join('');
}

export function renderFeePreview(container, preview) {
  if (!preview) { container.hidden = true; container.innerHTML = ''; return; }
  const discount = preview.fee < preview.baseFee
    ? `<dt>Senior discount</dt><dd>20% applied</dd>` : '';
  container.hidden = false;
  container.innerHTML = `<dl>
    <dt>Fee</dt><dd>${preview.fee > 0 ? formatPeso(preview.fee) : 'Free'}</dd>${discount}
    <dt>Expected release</dt><dd>${formatDate(preview.expectedReleaseDate)}</dd>
  </dl>`;
}

function tracker(status) {
  const index = PROGRESS_STEPS.indexOf(status);
  if (index === -1) return '';
  const items = PROGRESS_STEPS.map((step, i) =>
    `<li class="${i < index ? 'done' : i === index ? 'current' : ''}">${esc(step)}</li>`).join('');
  return `<ol class="tracker" aria-label="Progress: ${esc(status)}">${items}</ol>`;
}

function renderTicket(request) {
  const release = request.dateReleased
    ? `<div><dt>Released</dt><dd>${formatDateTime(request.dateReleased)}</dd></div>`
    : `<div><dt>Expected release</dt><dd>${formatDate(request.expectedReleaseDate)}</dd></div>`;
  const note = request.status === 'Rejected'
    ? `<p class="ticket-note"><strong>Not approved.</strong> ${esc(request.rejectionReason || 'Please visit the barangay hall for details.')}</p>` : '';
  const cancel = request.status === 'Pending'
    ? `<div class="ticket-actions"><button class="btn btn-danger btn-sm" type="button" data-cancel="${request.id}">Cancel request</button></div>` : '';

  return `
    <article class="ticket">
      <div class="ticket-head">
        <div><p class="ticket-ref">${referenceNumber(request.id)}</p><h3>${esc(request.typeName)}</h3><p class="muted">${esc(request.purpose)}</p></div>
        ${statusChip(request.status)}
      </div>
      ${note}
      <dl class="ticket-meta">
        <div><dt>Requested</dt><dd>${formatDateTime(request.dateRequested)}</dd></div>
        ${release}
        <div><dt>Fee</dt><dd>${request.fee > 0 ? formatPeso(request.fee) : 'Free'}</dd></div>
      </dl>
      ${tracker(request.status)}
      ${cancel}
    </article>`;
}

export function renderTicketList(container, requests) {
  if (!requests.length) {
    container.innerHTML = `<div class="empty">
      <h2>No requests yet</h2>
      <p class="muted">Request your first barangay document in about a minute.</p>
      <a class="btn btn-primary" href="request-form.html">Request a document</a></div>`;
    return;
  }
  container.innerHTML = requests.map(renderTicket).join('');
}
