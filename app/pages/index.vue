<template>
  <main class="min-h-screen w-screen flex justify-center items-center">
    <div class="flex flex-col items-center justify-center gap-4 p-4">
      <UPageCard class="w-full max-w-md">
        <UAuthForm
          :schema="schema"
          title="Login"
          description="Enter your credentials to access your account."
          icon="i-lucide-user"
          :fields="fields"
          :submit="{ disabled: false }"
          @submit="onSubmit"
        />
      </UPageCard>
      <div class="text-sm text-gray-500">
        <p>Current refresh token: {{ refreshToken || "none" }}</p>
        <p>Current access token: {{ accessToken || "none" }}</p>
      </div>
      <UButton label="Test" @click="refreshToken = null" />
      <UButton label="Test Get Data" @click="getData" />
    </div>
  </main>
</template>

<script setup lang="ts">
import * as z from "zod";
import type { FormSubmitEvent, AuthFormField } from "@nuxt/ui";

const refreshToken = useCookie("refresh_token");
const accessToken = useState("access_token");

const fields: AuthFormField[] = [
  {
    name: "username",
    type: "text",
    label: "Username",
    placeholder: "Enter your username",
    required: true,
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    placeholder: "Enter your password",
    required: true,
  },
];

const schema = z.object({
  username: z.string("Username is required"),
  password: z
    .string("Password is required")
    .min(8, "Must be at least 8 characters"),
});

type Schema = z.output<typeof schema>;

async function onSubmit(payload: FormSubmitEvent<Schema>) {
  console.log("Submitted", payload.data);
  try {
    const res = await $fetch<{
      refresh_token: string;
      access_token: string;
    }>("/users/sessions", {
      method: "POST",
      body: {
        user: {
          username: payload.data.username,
          password: payload.data.password,
        },
      },
    });

    console.log("Response:", res);

    if (res.refresh_token) {
      refreshToken.value = res.refresh_token;
    }
    if (res.access_token) {
      accessToken.value = res.access_token;
    }
  } catch (error) {
    console.error("Login failed:", error);
  }
}

async function getData() {
  const { data } = await useAuthFetch("/clients");
  console.log("Response:", data.value);
}
</script>
