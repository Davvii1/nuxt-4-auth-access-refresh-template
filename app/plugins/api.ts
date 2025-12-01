export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig().public;
  const accessToken = useState("access_token");
  const refreshToken = useCookie("refresh_token");

  const api = $fetch.create({
    baseURL: config.apiBase as string,

    onRequest({ options }) {
      if (accessToken.value) {
        options.headers.set("Authorization", `Bearer ${accessToken.value}`);
      }
    },

    async onResponseError({ request, response }) {
      if (response && response.status === 401) {
        await refreshAccessToken();
        api(request);
      }
    },
  });

  async function refreshAccessToken() {
    const refreshResponse = await $fetch<{
      data: {
        access_token: string;
        refresh_token: string;
      };
    }>(`/users/refresh_token`, {
      method: "POST",
      body: { refresh_token: refreshToken.value },
    });

    if (refreshResponse.data.refresh_token) {
      refreshToken.value = refreshResponse.data.refresh_token;
    }
    if (refreshResponse.data.access_token) {
      accessToken.value = refreshResponse.data.access_token;
    }
  }

  return {
    provide: { api },
  };
});
