import React from "react";

export default function CardResult({ title, data }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </section>
  );
}
