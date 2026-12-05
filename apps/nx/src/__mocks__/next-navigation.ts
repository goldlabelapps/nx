import { vi } from "vitest";

const mockRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  prefetch: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
};

export const useRouter = vi.fn(() => mockRouter);
export const usePathname = vi.fn(() => "/");
export const useSearchParams = vi.fn(() => new URLSearchParams());
export const useParams = vi.fn(() => ({}));
export const useSelectedLayoutSegment = vi.fn(() => null);
export const useSelectedLayoutSegments = vi.fn(() => []);
export const redirect = vi.fn();
export const notFound = vi.fn();

const nextNavigationMock = {
  useRouter,
  usePathname,
  useSearchParams,
  useParams,
  useSelectedLayoutSegment,
  useSelectedLayoutSegments,
  redirect,
  notFound,
};

export default nextNavigationMock;
