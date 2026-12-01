import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ConfirmDialog } from '@/components/feedback/confirm-dialog'

describe('ConfirmDialog', () => {
  it('requires an explicit confirmation before invoking the action', async () => {
    const onConfirm = jest.fn()

    render(
      <ConfirmDialog
        description="Cette action ne peut pas être annulée."
        onConfirm={onConfirm}
        title="Supprimer ce CV ?"
        trigger={<button type="button">Supprimer</button>}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Supprimer' }))

    expect(await screen.findByRole('alertdialog')).toHaveTextContent(
      'Supprimer ce CV ?',
    )
    expect(onConfirm).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Confirmer' }))
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1))
  })
})
