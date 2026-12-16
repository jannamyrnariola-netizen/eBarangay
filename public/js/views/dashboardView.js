import { esc } from './dom.js';
import { statusChip, referenceNumber } from './requestView.js';
import { formatDateTime, formatPeso } from '../utils/formatters.js';
import { ACTION_LABELS, NEXT_STATUSES, STATUSES } from '../utils/status.js';

export function renderStatusFilter(select) {
  select.innerHTML = '<option value="">All statuses</option>' +
    STATUSES.map((status) => `<option value="${esc(status)}">${esc(status)}</option>`).join('');
}

export function renderStats(container, stats, activeStatus) {
  const total = Object.values(stats).reduce((sum, n) => sum + n, 0);
  const tile = (label, value, status) =>
    `<button class="stat" type="button" data-status="${esc(status)}" aria-pressed="${activeStatus === status}">
       <strong>${value}</strong>${esc(label)}</button>`;
  container.innerHTML = tile('All requests', total, '') +
    ['Pending', 'Under Review', 'Approved', 'Ready for Pickup', 'Released']
      .map((status) => tile(status, stats[status] ?? 0, status)).join('');
}

export function renderRequestTable(tbody, requests) {
  if (!requests.length) {
    tbody.innerHTML = '<tr><td colspan="7" class="muted">No requests match your filters.</td></tr>';
    return;
  }
  tbody.innerHTML = requests.map((request) => {
    const actions = (NEXT_STATUSES[request.status] ?? []).map((next) => {
      const danger = next === 'Rejected';
      return `<button class="btn btn-sm ${danger ? 'btn-danger' : 'btn-secondary'}" type="button"
                data-id="${request.id}" data-status="${esc(next)}">${esc(ACTION_LABELS[next])}</button>`;
    }).join('');
    const reason = request.status === 'Rejected' && request.rejectionReason
      ? `<p class="reason">${esc(request.rejectionReason)}</p>` : '';
    return `<tr>
      <td>${referenceNumber(request.id)}</td>
      <td>${esc(request.residentName)}<span class="sub">${esc(request.purok || '')}</span></td>
      <td>${esc(request.typeName)}<span class="sub">${esc(request.purpose)}</span></td>
      <td>${formatDateTime(request.dateRequested)}</td>
      <td>${request.fee > 0 ? formatPeso(request.fee) : 'Free'}</td>
      <td>${statusChip(request.status)}${reason}</td>
      <td><div class="row-actions">${actions || '<span class="muted">No further action</span>'}</div></td>
    </tr>`;
  }).join('');
}
