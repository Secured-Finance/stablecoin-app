import { composeStories } from '@storybook/react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as stories from './Tooltip.stories';

const { Default } = composeStories(stories);
const message = 'If the conditions are fulfilled, the trade will be executed.';

async function hoverTrigger(user: ReturnType<typeof userEvent.setup>) {
    await act(async () => {
        await user.hover(screen.getByTestId('information-circle'));
    });
}

describe('Tooltip Component', () => {
    it('renders the trigger with the tooltip closed', () => {
        render(<Default />);
        expect(screen.getByTestId('information-circle')).toBeInTheDocument();
        expect(screen.queryByText(message)).not.toBeInTheDocument();
    });

    it('unmounts without errors', () => {
        const spy = jest.spyOn(console, 'error');
        try {
            const { unmount } = render(<Default />);
            expect(unmount).not.toThrow();
            expect(spy).not.toHaveBeenCalled();
        } finally {
            spy.mockRestore();
        }
    });

    it('shows the message on hover', async () => {
        const user = userEvent.setup();
        render(<Default />);
        await hoverTrigger(user);
        expect(await screen.findByText(message)).toBeVisible();
    });

    it('dismisses the open tooltip when the pointer moves away', async () => {
        const user = userEvent.setup();
        render(<Default />);
        await hoverTrigger(user);
        expect(await screen.findByText(message)).toBeVisible();

        // Move beyond Tippy's interactive border around the zero-size jsdom rect.
        await user.pointer({
            target: document.body,
            coords: { clientX: 100, clientY: 100 },
        });
        await waitFor(() => {
            expect(screen.queryByText(message)).not.toBeInTheDocument();
            expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
        });
    });

    it('keeps a disabled tooltip closed on hover', async () => {
        const user = userEvent.setup();
        render(<Default disabled />);
        await hoverTrigger(user);
        expect(screen.queryByText(message)).not.toBeInTheDocument();
    });
});
