import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'loanMoney',
  standalone: true,
})
export class LoanMoneyPipe implements PipeTransform {
  transform(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') return '—';
    const text = String(value);
    if (!/^[-+]?\d+(?:\.\d{1,2})?$/.test(text)) return text;

    const negative = text.startsWith('-');
    const unsigned = text.replace(/^[+-]/, '');
    const [whole, fraction = ''] = unsigned.split('.');
    const formattedWhole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return `${negative ? '-' : ''}${formattedWhole}.${fraction.padEnd(2, '0')}`;
  }
}
