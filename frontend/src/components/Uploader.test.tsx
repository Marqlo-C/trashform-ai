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

it('sends browser coordinates when the user allows location', async () => {
  const getCurrentPosition = vi.fn((ok: PositionCallback) =>
    ok({ coords: { latitude: 38.54491, longitude: -121.74052 } } as GeolocationPosition),
  );
  Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true });
  const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) =>
    String(url).includes('bigdatacloud')
      ? new Response(JSON.stringify({ city: 'Davis', principalSubdivision: 'California' }))
      : new Response(JSON.stringify(result), { status: 200 }),
  );
  render(<Uploader onResult={vi.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: /use my location/i }));
  await waitFor(() => expect(screen.getByPlaceholderText(/city/i)).toHaveValue('Davis, California'));

  pickFile(new File(['png'], 'can.png', { type: 'image/png' }));
  fireEvent.click(screen.getByRole('button', { name: /identify item/i }));
  await waitFor(() => expect(fetchMock.mock.calls.some(([u]) => u === '/api/predict')).toBe(true));
  const body = fetchMock.mock.calls.find(([u]) => u === '/api/predict')![1]!.body as FormData;
  expect(body.get('location')).toBe('Davis');
  expect(body.get('region')).toBe('California');
  expect(body.get('lat')).toBe('38.545'); // rounded to ~100 m before leaving the browser
});
