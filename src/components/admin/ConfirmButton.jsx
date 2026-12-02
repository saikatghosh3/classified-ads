"use client";

export default function ConfirmButton({
  children,
  message = "Are you sure?",
  className = "",
  name,
  value
}) {
  return (
    <button
      type="submit"
      name={name}
      value={value}
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
