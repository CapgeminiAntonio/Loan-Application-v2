import { Component, Input } from '@angular/core';

@Component({
  standalone: true,
  selector: 'app-status-badge',
  template: `<span class="status" [class]="status.toLowerCase()">{{ status }}</span>`,
  styles: `
    .status { display:inline-block; padding:.25rem .55rem; border-radius:999px; font-size:.8rem; font-weight:700; }
    .submitted { background:#dbeafe; color:#1e40af; }
    .approved { background:#dcfce7; color:#166534; }
    .rejected { background:#fee2e2; color:#991b1b; }
  `,
})
export class StatusBadgeComponent {
  @Input({ required: true }) status: 'SUBMITTED' | 'APPROVED' | 'REJECTED' = 'SUBMITTED';
}
