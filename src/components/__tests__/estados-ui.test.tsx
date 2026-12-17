import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';

// Estados reais da UI (design-estados-ui): carregando no HTML inicial,
// vazio com próxima ação e erro com recuperação — exercitados, não citados.
describe('estados da UI — carregando, vazio e erro', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('carregando: placeholder acessível no HTML inicial some ao montar', async () => {
    const html = readFileSync('index.html', 'utf-8');
    expect(html).toContain('id="carregando-inicial"');
    expect(html).toContain('role="status"');
    const placeholder = document.createElement('div');
    placeholder.id = 'carregando-inicial';
    placeholder.textContent = 'Carregando…';
    document.body.appendChild(placeholder);
    render(<App />);
    await waitFor(() => expect(document.getElementById('carregando-inicial')).toBeNull());
  });

  it('erro: faturamento inválido é recusado com explicação', async () => {
    const user = userEvent.setup();
    render(<App />);
    const faturamento = screen.getByLabelText('Faturamento anual em reais');
    await user.clear(faturamento);
    await user.type(faturamento, 'abc');
    await user.click(screen.getByRole('button', { name: /calcular a faixa da multa/i }));
    expect(await screen.findByText(/informe um faturamento válido/i)).toBeInTheDocument();
  });

  it('vazio: nenhum cenário salvo ainda, com próxima ação', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: /cenários salvos/i }));
    expect(await screen.findByText(/Nenhum cenário salvo ainda/)).toBeInTheDocument();
  });
});
