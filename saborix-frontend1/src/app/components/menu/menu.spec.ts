import { TestBed } from '@angular/core/testing';
import { Menu } from './menu';

describe('Menú', () => {
  it('no muestra enlaces administrativos a una sesión anónima', () => {
    sessionStorage.clear();
    const fixture = TestBed.createComponent(Menu);
    fixture.detectChanges();
    const html: HTMLElement = fixture.nativeElement;
    expect(html.textContent).not.toContain('Historial clientes');
    expect(html.querySelector('a')).toBeNull();
  });
});
