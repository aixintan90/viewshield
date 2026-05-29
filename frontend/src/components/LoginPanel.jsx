import React from "react";

export default function LoginPanel({ onLogin }) {
  const [username, setUsername] = React.useState("alice");
  const [password, setPassword] = React.useState("123456");

  const submit = (e) => {
    e.preventDefault();
    onLogin({ username, password });
  };

  return (
    <section className="card">
      <h2>1) 登录并生成用户水印</h2>
      <form onSubmit={submit} className="stack">
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="用户名" />
        <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="密码" type="password" />
        <button type="submit">登录 / 注册</button>
      </form>
    </section>
  );
}
