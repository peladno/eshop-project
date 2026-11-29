import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Item from '../../Components/Item';
import ItemCount from '../../Components/ItemCount';
import Button from '../../Shared/Button';
import Notifications from '../../Shared/Notifications';
import { useAuthStore } from '../../Store/useAuthStore';
import { useNotificationStore } from '../../Store/useNotificationStore';

describe('Client Unit: UI Components', () => {
  beforeEach(() => {
    useAuthStore.setState({
      token: null,
      role: null,
      user: null,
      hydratingUser: false,
    });
    useNotificationStore.setState({ toasts: [] });
  });

  it('Button disables clicks and shows accessible loading spinner when loading=true', () => {
    render(<Button loading>Place order</Button>);

    const btn = screen.getByRole('button', { name: /place order/i });
    expect(btn).toBeDisabled();
    expect(screen.getByRole('status', { name: /loading/i })).toBeInTheDocument();
  });

  it('Item renders formatted price, stock badge, and product detail link', () => {
    render(
      <MemoryRouter>
        <Item
          id="prod-42"
          name="Studio Headphones"
          photo="https://placehold.co/400x400/png"
          price={340}
          category="Headphones"
          stock={0}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Studio Headphones')).toBeInTheDocument();
    expect(screen.getByText('$340.00')).toBeInTheDocument();
    expect(screen.getByText('Sold out')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/item/prod-42');
  });

  it('ItemCount enforces [1..stock] bounds and prompts auth when unauthenticated', async () => {
    const user = userEvent.setup();
    const onAddToCart = vi.fn();
    const onRequireAuth = vi.fn();

    const { rerender } = render(
      <ItemCount
        stock={3}
        initial={1}
        onAddToCart={onAddToCart}
        onRequireAuth={onRequireAuth}
      />
    );

    const incBtn = screen.getByRole('button', { name: /increase quantity/i });
    const addBtn = screen.getByRole('button', { name: /add to bag/i });

    await user.click(incBtn);
    await user.click(incBtn);
    await user.click(incBtn); // Capped at stock = 3
    expect(screen.getByText('3')).toBeInTheDocument();

    // Unauthenticated -> triggers onRequireAuth
    await user.click(addBtn);
    expect(onRequireAuth).toHaveBeenCalledOnce();
    expect(onAddToCart).not.toHaveBeenCalled();

    // Authenticated -> triggers onAddToCart(3)
    useAuthStore.setState({
      token: 'valid-jwt',
      role: 'user',
      user: {
        _id: 'u1',
        username: 'alex',
        name: 'Alex',
        email: 'a@b.com',
        phone: '12345678',
        address: 'Addr',
        photo: 'https://placehold.co/50/png',
      },
    });
    rerender(
      <ItemCount
        stock={3}
        initial={1}
        onAddToCart={onAddToCart}
        onRequireAuth={onRequireAuth}
      />
    );

    await user.click(screen.getByRole('button', { name: /add to bag/i }));
    expect(onAddToCart).toHaveBeenCalledWith(3);
  });

  it('Notifications renders active toasts and dismisses when closed', async () => {
    const user = userEvent.setup();
    useNotificationStore.getState().notifySuccess('Item added to bag');

    render(<Notifications />);
    expect(screen.getByText('Item added to bag')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /dismiss notification/i })
    );
    expect(screen.queryByText('Item added to bag')).not.toBeInTheDocument();
  });
});
