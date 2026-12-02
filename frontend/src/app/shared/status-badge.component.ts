import { Component, Input } from '@angular/core';

@Component({
  standalone: true,
  selector: 'app-status-badge',
  template: `<span class="status" [class]="status.toLowerCase()">{{ status }}</span>`,
  styles: `
    .status { display:inline-flex; align-items:center; gap:.35rem; padding:.32rem .65rem; border-radius:999px; font-size:.75rem; font-weight:800; letter-spacing:.015em; }
    .status::before { content:''; width:6px; height:6px; border-radius:50%; background:currentColor; }
    .submitted { background:#eaf2ff; color:#1d4ed8; }
    .approved { background:#eaf8ef; color:#15803d; }
    .rejected { background:#fff0f0; color:#b42318; }
  `,
})
export class StatusBadgeComponent {
  @Input({ required: true }) status: 'SUBMITTED' | 'APPROVED' | 'REJECTED' = 'SUBMITTED';
}
