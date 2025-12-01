import type { UseFetchOptions } from "nuxt/app";

export function useAuthFetch<T>(
  url: string | (() => string),
  options: UseFetchOptions<T> = {} as UseFetchOptions<T>
) {
  return useFetch(url, {
    ...options,
    $fetch: useNuxtApp().$api as typeof $fetch,
  });
}
