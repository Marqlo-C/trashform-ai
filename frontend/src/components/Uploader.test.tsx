import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Uploader } from './Uploader';

const result = {
  material: { slug: 'glass', name: 'Glass', icon: '🍷', category: 'recyclable', refund_potential: 'high' },
  confidence: 0.93,
  alternatives: [],
  impact: {},
  guidance: {},
  centers: [],
  location: {},
};

beforeAll(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => vi.restoreAllMocks());

function pickFile(file: File) {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(input, { target: { files: [file] } });
}

it('rejects files that are not images', () => {
  render(<Uploader onResult={vi.fn()} />);
  pickFile(new File(['hello'], 'notes.txt', { type: 'text/plain' }));
  expect(screen.getByRole('alert')).toHaveTextContent(/doesn’t look like an image/);
  expect(screen.getByRole('button', { name: /identify item/i })).toBeDisabled();
});

it('uploads the image with the chosen city and reports the result', async () => {
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(result), { status: 200, headers: { 'Content-Type': 'application/json' } }),
  );
  const onResult = vi.fn();
  render(<Uploader onResult={onResult} />);

  pickFile(new File(['png'], 'bottle.png', { type: 'image/png' }));
  fireEvent.change(screen.getByPlaceholderText(/city/i), { target: { value: 'Seattle' } });
  fireEvent.click(screen.getByRole('button', { name: /identify item/i }));

  await waitFor(() => expect(onResult).toHaveBeenCalledWith(result, 'blob:preview'));
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe('/api/predict');
  expect((init!.body as FormData).get('location')).toBe('Seattle');
});

it('shows the server error message', async () => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ error: 'File is not a readable image' }), { status: 400 }),
  );
  render(<Uploader onResult={vi.fn()} />);
  pickFile(new File(['x'], 'broken.png', { type: 'image/png' }));
  fireEvent.click(screen.getByRole('button', { name: /identify item/i }));
  expect(await screen.findByRole('alert')).toHaveTextContent('File is not a readable image');
});
