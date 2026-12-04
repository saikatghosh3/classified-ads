"use client";

import ErrorPage from "@/views/ErrorPage.jsx";

export default function Error({ error, reset }) {
  return <ErrorPage error={error} reset={reset} />;
}
