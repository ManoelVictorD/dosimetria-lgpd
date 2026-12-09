import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FineGauge } from '../FineGauge';

describe('FineGauge', () => {
  it('mostra piso, estimado, teto da faixa e teto legal', () => {
    render(<FineGauge minCents={39_000} valueCents={304_000} maxCents={1_980_000} capCents={2_400_000} />);
    const figure = screen.getByRole('img');
    // O Intl.NumberFormat usa espaço inquebrável após "R$" — \s casa com ele.
    expect(figure.getAttribute('aria-label')).toMatch(/R\$\s3\.040,00/);
    expect(figure.textContent).toMatch(/piso R\$\s390,00/);
    expect(figure.textContent).toMatch(/teto da faixa R\$\s19\.800,00/);
    expect(figure.textContent).toMatch(/teto legal R\$\s24\.000,00/);
    expect(figure.textContent).toMatch(/estimado R\$\s3\.040,00/);
  });

  it('valor igual ao teto não quebra a régua (rótulos se rearranjam)', () => {
    const { container } = render(
      <FineGauge minCents={39_000} valueCents={2_400_000} maxCents={2_400_000} capCents={2_400_000} />,
    );
    expect(container.querySelector('svg')).not.toBeNull();
    expect(screen.getByRole('img').textContent).toMatch(/estimado R\$\s24\.000,00/);
  });
});
