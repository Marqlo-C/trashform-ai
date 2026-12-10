import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Uploader } from './Uploader';
import { api, ApiError } from '../lib/api';

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return { ...actual, api: { ...actual.api, predict: vi.fn() } };
});

const result = {
  material: { slug: 'glass', name: 'Glass', icon: '', category: 'recyclable', refund_potential: 'high' },
  confidence: 0.93,
  alternatives: [],
  impact: {},
  guidance: {},
  centers: [],
  location: null,
};

const predict = vi.mocked(api.predict);

beforeAll(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  vi.restoreAllMocks();
  predict.mockReset();
});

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

it('analyzes the image with the typed city and reports the result', async () => {
  predict.mockResolvedValue(result as never);
  const onResult = vi.fn();
  render(<Uploader onResult={onResult} />);

  const file = new File(['png'], 'bottle.png', { type: 'image/png' });
  pickFile(file);
  fireEvent.change(screen.getByPlaceholderText(/city/i), { target: { value: 'Seattle' } });
  fireEvent.click(screen.getByRole('button', { name: /identify item/i }));

  await waitFor(() => expect(onResult).toHaveBeenCalledWith(result, 'blob:preview'));
  expect(predict).toHaveBeenCalledWith(file, { city: 'Seattle' });
});

it('shows the error message when analysis fails', async () => {
  predict.mockRejectedValue(new ApiError('That file couldn’t be read as an image. Try a JPG or PNG.', 400));
  render(<Uploader onResult={vi.fn()} />);
  pickFile(new File(['x'], 'broken.png', { type: 'image/png' }));
  fireEvent.click(screen.getByRole('button', { name: /identify item/i }));
  expect(await screen.findByRole('alert')).toHaveTextContent('couldn’t be read as an image');
});

it('passes browser coordinates when the user allows location', async () => {
  predict.mockResolvedValue(result as never);
  const getCurrentPosition = vi.fn((ok: PositionCallback) =>
    ok({ coords: { latitude: 38.54491, longitude: -121.74052 } } as GeolocationPosition),
  );
  Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true });
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ city: 'Davis', principalSubdivision: 'California' })),
  );
  render(<Uploader onResult={vi.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: /use my location/i }));
  await waitFor(() => expect(screen.getByPlaceholderText(/city/i)).toHaveValue('Davis, California'));

  pickFile(new File(['png'], 'can.png', { type: 'image/png' }));
  fireEvent.click(screen.getByRole('button', { name: /identify item/i }));
  await waitFor(() => expect(predict).toHaveBeenCalled());
  // Rounded to ~100 m before it leaves the browser
  expect(predict.mock.calls[0][1]).toEqual({ city: 'Davis', region: 'California', lat: 38.545, lng: -121.741 });
});
