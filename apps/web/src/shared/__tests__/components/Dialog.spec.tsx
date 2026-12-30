import { describe, expect, it } from '@jest/globals';
import { renderWithProviders } from '@shared/utils/testSetup';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import Dialog from '../../components/Dialog/Dialog';

function DialogExample() {
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>Abrir</button>
      <Dialog open={isOpen} onClose={() => setOpen(false)} title="Confirmar" secondaryButtonLabel="Voltar" />
    </>
  );
}

describe('Dialog', () => {
  it('should keep the focus inside and give it back when closed', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DialogExample />);
    const trigger = screen.getByRole('button', { name: 'Abrir' });

    await user.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Confirmar' });
    expect(dialog).toHaveFocus();

    await user.tab();
    await user.tab();
    await user.tab();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
