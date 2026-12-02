"use client";

import ErrorPage from "@/views/ErrorPage.jsx";

export default function Error({ error }) {
  return <ErrorPage error={error} />;
}
