import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Semanal 28/12, frente C: nenhuma aba essencial escondida atras de
// rolagem interna sem indicacao nas larguras estreitas.
const app = readFileSync('src/App.tsx', 'utf8');

describe('abas sem rolagem interna escondida', () => {
  it('a lista de abas quebra em linhas', () => {
    expect(app).toContain('flex-wrap gap-1');
    expect(app).not.toContain('overflow-x-auto px-4');
  });
});
