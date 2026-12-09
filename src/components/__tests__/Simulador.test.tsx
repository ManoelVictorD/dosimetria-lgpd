import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DEFAULT_PARAMETERS } from '../../lib/parameters';
import { Simulador } from '../../pages/Simulador';

describe('Simulador', () => {
  it('calcula a faixa com os valores padrão (R$ 1.200.000, média, grau 1 → R$ 3.040,00)', async () => {
    const user = userEvent.setup();
    render(<Simulador params={DEFAULT_PARAMETERS} />);
    await user.click(screen.getByRole('button', { name: /calcular a faixa da multa/i }));
    expect(await screen.findByText('Laudo da simulação')).toBeInTheDocument();
    // O valor estimado aparece no cartão de destaque e, na tabela, como
    // valor-base e como multa (fator 1,00 — sem atenuantes nem agravantes).
    expect(screen.getAllByText('R$ 3.040,00')).toHaveLength(3);
    expect(screen.getByText(/advertência é possível/i)).toBeInTheDocument();
  });

  it('mostra o plano de redução com a cessação em primeiro lugar', async () => {
    const user = userEvent.setup();
    render(<Simulador params={DEFAULT_PARAMETERS} />);
    await user.click(screen.getByRole('button', { name: /calcular a faixa da multa/i }));
    expect(await screen.findByText('O que fazer agora para reduzir')).toBeInTheDocument();
    expect(screen.getByText('Cessar a infração agora')).toBeInTheDocument();
  });

  it('rejeita faturamento inválido com mensagem em pt-BR', async () => {
    const user = userEvent.setup();
    render(<Simulador params={DEFAULT_PARAMETERS} />);
    const revenue = screen.getByLabelText('Faturamento anual em reais');
    await user.clear(revenue);
    await user.type(revenue, 'abc');
    await user.click(screen.getByRole('button', { name: /calcular a faixa da multa/i }));
    expect(await screen.findByText(/informe um faturamento válido/i)).toBeInTheDocument();
    expect(screen.queryByText('Laudo da simulação')).not.toBeInTheDocument();
  });

  it('com a minuta CP 02/2026 e ECA Digital, mostra a soma por lei', async () => {
    const user = userEvent.setup();
    render(<Simulador params={DEFAULT_PARAMETERS} />);
    await user.click(screen.getByLabelText(/aplicar a minuta da cp 02\/2026/i));
    await user.click(screen.getByLabelText(/ECA Digital/i));
    await user.click(screen.getByRole('button', { name: /calcular a faixa da multa/i }));
    expect(await screen.findByText(/minuta cp 02\/2026 aplicada/i)).toBeInTheDocument();
    expect(screen.getByText('ECA Digital (minuta)')).toBeInTheDocument();
  });
});
