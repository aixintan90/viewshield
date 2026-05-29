import React from "react";
import { API_BASE, postForm, postJson } from "./api/client";
import "./styles.css";

const modules = [
  {
    id: "overview",
    index: "01",
    name: "安全态势总览",
    subtitle: "云边端管控闭环",
  },
  {
    id: "assets",
    index: "02",
    name: "数据资产与云边请求",
    subtitle: "资产访问与策略生成",
  },
  {
    id: "watermark",
    index: "03",
    name: "动态水印工作台",
    subtitle: "图片与 PDF 动态染色",
  },
  {
    id: "attack",
    index: "04",
    name: "攻击实验室",
    subtitle: "压缩、缩放、裁剪模拟",
  },
  {
    id: "trace",
    index: "05",
    name: "安全管控溯源",
    subtitle: "泄露样本归因分析",
  },
  {
    id: "ledger",
    index: "06",
    name: "可信证据链",
    subtitle: "审计日志与链式校验",
  },
];

const demoAssets = [
  {
    id: "ASSET-001",
    name: "机密设计图纸",
    type: "JPG/PNG",
    level: "机密",
    owner: "云端图纸库",
    policy: "高强度水印，禁止明文导出",
  },
  {
    id: "ASSET-002",
    name: "研发中期报告",
    type: "PDF",
    level: "内部",
    owner: "云端文档库",
    policy: "会话水印，允许审计下载",
  },
  {
    id: "ASSET-003",
    name: "合同扫描件",
    type: "PDF/图片",
    level: "敏感",
    owner: "边缘缓存区",
    policy: "动态令牌，访问后写入证据链",
  },
];

function pseudoHash(value) {
  let hash = 2166136261;
  const text = String(value);
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0").toUpperCase();
}

function makeId(prefix) {
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  return `${prefix}-${date}-${pseudoHash(`${Date.now()}-${Math.random()}`).slice(0, 6)}`;
}

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString("zh-CN", { hour12: false });
}

function SectionHeader({ eyebrow, title, description, action }) {
  return (
    <div className="section-header">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

function MetricCard({ label, value, tone = "teal" }) {
  return (
    <div className={`metric-card tone-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ResultBlock({ title, data }) {
  return (
    <div className="result-block">
      <div className="result-title">{title}</div>
      <pre>{JSON.stringify(data || {}, null, 2)}</pre>
    </div>
  );
}

function WelcomeScreen({ onStart }) {
  return (
    <main className="welcome-screen">
      <div className="hero-grid" aria-hidden="true" />
      <section className="welcome-content">
        <div className="brand-mark">VS</div>
        <h1>视界盾 ViewShield</h1>
        <p className="hero-subtitle">云边隔离动态染色与可信溯源平台</p>
        <p className="hero-copy">
          面向云边协同办公中的屏显泄密风险，模拟云端数据隔离、边缘策略转发、终端动态水印和安全管控溯源的完整演示闭环。
        </p>
        <div className="hero-actions">
          <button className="primary hero-button" onClick={onStart}>开始演示</button>
        </div>
        <div className="trust-row">
          <span>云边隔离</span>
          <span>终端动态染色</span>
          <span>多证据溯源</span>
          <span>哈希链存证</span>
        </div>
      </section>
    </main>
  );
}

function LoginScreen({ onLogin, error }) {
  return (
    <main className="login-stage">
      <section className="login-intro">
        <div className="brand-mark">VS</div>
        <h1>进入演示系统</h1>
        <p>登录后进入模块化安全控制台。系统会把当前用户绑定到水印载荷，用于后续泄露样本溯源。</p>
      </section>
      <form className="login-card" onSubmit={onLogin}>
        <h2>用户登录</h2>
        <p>连接本地 FastAPI 后端并创建演示会话</p>
        <label>
          用户名
          <input name="username" autoComplete="username" />
        </label>
        <label>
          密码
          <input name="password" type="password" autoComplete="current-password" />
        </label>
        <button className="primary" type="submit">登录控制台</button>
        {error && <div className="error">{error}</div>}
      </form>
    </main>
  );
}

function Sidebar({ activeModule, setActiveModule, user, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark small">VS</div>
        <div>
          <strong>ViewShield</strong>
          <span>云边安全交互</span>
        </div>
      </div>
      <nav className="module-nav">
        {modules.map((item) => (
          <button
            key={item.id}
            className={activeModule === item.id ? "active" : ""}
            onClick={() => setActiveModule(item.id)}
          >
            <span className="nav-index">{item.index}</span>
            <span>
              <strong>{item.name}</strong>
              <small>{item.subtitle}</small>
            </span>
          </button>
        ))}
      </nav>
      <div className="sidebar-user">
        <span>当前用户</span>
        <strong>{user.username}</strong>
        <small>{user.user_id} · {user.watermark_payload}</small>
        <button className="ghost" onClick={onLogout}>退出登录</button>
      </div>
    </aside>
  );
}

function AppHeader({ activeModule, user, apiStatus }) {
  const current = modules.find((item) => item.id === activeModule);
  return (
    <header className="topbar">
      <div>
        <span className="eyebrow">ViewShield Console</span>
        <h1>{current?.name || "安全态势总览"}</h1>
      </div>
      <div className="topbar-status">
        <span className={apiStatus === "online" ? "status online" : "status"}>{apiStatus === "online" ? "后端在线" : "待连接"}</span>
        <span className="status strong">终端可信 92</span>
        <span className="status">{user.username}</span>
      </div>
    </header>
  );
}

function Topology({ currentAsset, currentSession }) {
  return (
    <div className="topology">
      {[
        ["云端数据仓", currentAsset ? currentAsset.name : "原始敏感资产"],
        ["边缘隔离网关", currentSession ? currentSession.gateway : "EDGE-GW-01"],
        ["终端动态染色", currentSession ? currentSession.policyId : "等待策略"],
        ["安全管控层", "溯源与存证"],
      ].map(([title, sub], index) => (
        <React.Fragment key={title}>
          <div className="topology-node">
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{title}</strong>
            <small>{sub}</small>
          </div>
          {index < 3 && <div className="topology-line" />}
        </React.Fragment>
      ))}
    </div>
  );
}

function OverviewModule({ stats, ledger, currentAsset, currentSession, setActiveModule }) {
  const latest = ledger.slice(-4).reverse();
  return (
    <div className="module-page">
      <SectionHeader
        eyebrow="Overview"
        title="云边端安全态势"
        action={<button className="primary" onClick={() => setActiveModule("assets")}>请求云端资产</button>}
      />
      <Topology currentAsset={currentAsset} currentSession={currentSession} />
      <div className="metrics-grid">
        <MetricCard label="统计窗口" value={stats ? `最近 ${stats.window} 次` : "待统计"} />
        <MetricCard label="综合命中率" value={stats ? `${stats.hit_rate}%` : "-"} tone="cyan" />
        <MetricCard label="水印命中" value={stats ? stats.watermark_hits : "-"} tone="indigo" />
        <MetricCard label="证据链事件" value={ledger.length} tone="amber" />
      </div>
      <div className="two-column">
        <section className="surface">
          <h3>当前会话策略</h3>
          <div className="policy-list">
            <div><span>资产</span><strong>{currentAsset ? currentAsset.name : "尚未请求"}</strong></div>
            <div><span>会话</span><strong>{currentSession ? currentSession.sessionId : "等待创建"}</strong></div>
            <div><span>算法</span><strong>DWT-DCT 隐形水印</strong></div>
            <div><span>令牌</span><strong>{currentSession ? currentSession.token : "等待策略下发"}</strong></div>
          </div>
        </section>
        <section className="surface">
          <h3>最近证据事件</h3>
          <div className="mini-timeline">
            {latest.length ? latest.map((item) => (
              <div key={item.id}>
                <span>{formatTime(item.ts)}</span>
                <strong>{item.type}</strong>
                <small>{item.detail}</small>
              </div>
            )) : <p className="muted">暂无事件，登录和请求资产后会自动写入。</p>}
          </div>
        </section>
      </div>
    </div>
  );
}

function AssetsModule({ user, currentAsset, requestAsset }) {
  return (
    <div className="module-page">
      <SectionHeader
        eyebrow="Cloud Edge Access"
        title="数据资产与云边请求"
      />
      <div className="asset-grid">
        {demoAssets.map((asset) => (
          <article className={currentAsset?.id === asset.id ? "asset-card selected" : "asset-card"} key={asset.id}>
            <div className="asset-top">
              <span>{asset.id}</span>
              <strong>{asset.level}</strong>
            </div>
            <h3>{asset.name}</h3>
            <p>{asset.policy}</p>
            <dl>
              <div><dt>类型</dt><dd>{asset.type}</dd></div>
              <div><dt>位置</dt><dd>{asset.owner}</dd></div>
              <div><dt>访问者</dt><dd>{user.username}</dd></div>
            </dl>
            <button className="primary" onClick={() => requestAsset(asset)}>请求访问并下发策略</button>
          </article>
        ))}
      </div>
    </div>
  );
}

function WatermarkModule({
  imgRef,
  pdfRef,
  embedImage,
  embedPdf,
  embedResult,
  pdfEmbedResult,
  currentSession,
}) {
  return (
    <div className="module-page">
      <SectionHeader
        eyebrow="Runtime Marking"
        title="动态水印工作台"
      />
      <div className="two-column">
        <section className="tool-surface">
          <h3>图片动态染色</h3>
          <p>上传 JPG、JPEG 或 PNG，后端将当前会话映射到用户水印载荷并写入隐形水印。</p>
          <input ref={imgRef} type="file" accept=".png,.jpg,.jpeg" />
          <div className="button-row">
            <button className="primary" onClick={embedImage}>嵌入图片水印</button>
            {embedResult?.preview && <a className="link-button" href={embedResult.preview} target="_blank" rel="noreferrer">查看带水印图片</a>}
          </div>
          <ResultBlock title="图片处理结果" data={embedResult || { session: currentSession?.sessionId || "未创建会话" }} />
        </section>
        <section className="tool-surface">
          <h3>PDF 文件染色</h3>
          <p>将 PDF 页面渲染为图像页后嵌入水印，再合成为可下载的带水印 PDF。</p>
          <input ref={pdfRef} type="file" accept=".pdf" />
          <div className="button-row">
            <button className="primary" onClick={embedPdf}>嵌入 PDF 水印</button>
            {pdfEmbedResult?.preview && <a className="link-button" href={pdfEmbedResult.preview} target="_blank" rel="noreferrer">下载带水印 PDF</a>}
          </div>
          <ResultBlock title="PDF 处理结果" data={pdfEmbedResult || { algorithm: "PDF pages + DWT-DCT" }} />
        </section>
      </div>
    </div>
  );
}

function AttackModule({ attack, attackFile, attackPreviewUrl, wmImageUrl, selectedAttack, setActiveModule }) {
  const attackOptions = [
    { id: "jpeg", label: "JPEG 压缩" },
    { id: "scale", label: "缩放扰动" },
    { id: "crop", label: "轻裁剪" },
  ];

  return (
    <div className="module-page">
      <SectionHeader
        eyebrow="Attack Lab"
        title="攻击实验室"
        action={<button className="ghost" onClick={() => setActiveModule("trace")}>进入溯源台</button>}
      />
      <div className="attack-layout">
        <section className="tool-surface">
          <h3>攻击方式</h3>
          <p>请先在“动态水印工作台”完成图片嵌入，再生成攻击样本。</p>
          <div className="attack-actions">
            {attackOptions.map((item) => (
              <button
                key={item.id}
                className={selectedAttack === item.id ? "primary" : "secondary"}
                onClick={() => attack(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="policy-list">
            <div><span>水印图片</span><strong>{wmImageUrl ? "已生成" : "待嵌入"}</strong></div>
            <div><span>攻击样本</span><strong>{attackFile ? attackFile.name : "待生成"}</strong></div>
          </div>
        </section>
        <section className="preview-surface">
          <h3>攻击样本预览</h3>
          {attackPreviewUrl ? (
            <img src={attackPreviewUrl} alt="攻击样本预览" />
          ) : (
            <div className="empty-preview">生成攻击样本后将在这里显示预览</div>
          )}
        </section>
      </div>
    </div>
  );
}

function TraceModule({
  leakRef,
  leakPdfRef,
  traceImage,
  tracePdf,
  extractResult,
  pdfExtractResult,
  attackFile,
}) {
  return (
    <div className="module-page">
      <SectionHeader
        eyebrow="Trace Console"
        title="安全管控溯源"
      />
      <div className="two-column">
        <section className="tool-surface">
          <h3>图片泄露溯源</h3>
          <p>{attackFile ? `已检测到攻击实验室样本：${attackFile.name}` : "可上传疑似泄露图片，或先在攻击实验室生成样本。"}</p>
          <input ref={leakRef} type="file" accept=".png,.jpg,.jpeg" />
          <button className="primary" onClick={traceImage}>提取并定位责任用户</button>
          <ResultBlock title="图片溯源结果" data={extractResult || { matched: false, hint: "等待上传样本" }} />
        </section>
        <section className="tool-surface">
          <h3>PDF 泄露溯源</h3>
          <p>上传带水印 PDF，后端会逐页渲染并尝试提取隐藏载荷。</p>
          <input ref={leakPdfRef} type="file" accept=".pdf" />
          <button className="primary" onClick={tracePdf}>提取 PDF 水印</button>
          <ResultBlock title="PDF 溯源结果" data={pdfExtractResult || { matched: false, hint: "等待上传 PDF" }} />
        </section>
      </div>
    </div>
  );
}

function LedgerModule({ users, stats, ledger, fetchUsers, fetchStats }) {
  const chainValid = ledger.every((item, index) => index === 0 || item.prevHash === ledger[index - 1].hash);
  return (
    <div className="module-page">
      <SectionHeader
        eyebrow="Trusted Ledger"
        title="可信证据链"
        action={<button className="ghost" onClick={() => { fetchUsers(); fetchStats(); }}>刷新后端统计</button>}
      />
      <div className="metrics-grid">
        <MetricCard label="链完整性" value={chainValid ? "通过" : "异常"} />
        <MetricCard label="事件总数" value={ledger.length} tone="cyan" />
        <MetricCard label="总提取次数" value={stats ? stats.total : "-"} tone="indigo" />
        <MetricCard label="指纹命中" value={stats ? stats.fingerprint_hits : "-"} tone="amber" />
      </div>
      <div className="two-column wide-left">
        <section className="surface">
          <h3>链式事件</h3>
          <div className="ledger-list">
            {ledger.map((item) => (
              <div className="ledger-item" key={item.id}>
                <span>{formatTime(item.ts)}</span>
                <strong>{item.type}</strong>
                <small>{item.detail}</small>
                <code>{item.hash}</code>
              </div>
            ))}
          </div>
        </section>
        <section className="surface">
          <h3>用户与载荷</h3>
          <div className="button-row compact">
            <button className="secondary" onClick={fetchUsers}>刷新用户</button>
            <button className="secondary" onClick={fetchStats}>刷新统计</button>
          </div>
          <table>
            <thead><tr><th>用户ID</th><th>用户名</th><th>水印载荷</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.user_id}><td>{u.user_id}</td><td>{u.username}</td><td>{u.watermark_payload}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

export default function App() {
  const [started, setStarted] = React.useState(false);
  const [user, setUser] = React.useState(null);
  const [activeModule, setActiveModule] = React.useState("overview");
  const [error, setError] = React.useState("");
  const [apiStatus, setApiStatus] = React.useState("checking");
  const [logs, setLogs] = React.useState([]);
  const [ledger, setLedger] = React.useState([]);
  const [currentAsset, setCurrentAsset] = React.useState(null);
  const [currentSession, setCurrentSession] = React.useState(null);
  const [embedResult, setEmbedResult] = React.useState(null);
  const [extractResult, setExtractResult] = React.useState(null);
  const [pdfEmbedResult, setPdfEmbedResult] = React.useState(null);
  const [pdfExtractResult, setPdfExtractResult] = React.useState(null);
  const [users, setUsers] = React.useState([]);
  const [stats, setStats] = React.useState(null);
  const [wmImageUrl, setWmImageUrl] = React.useState("");
  const [attackFile, setAttackFile] = React.useState(null);
  const [attackPreviewUrl, setAttackPreviewUrl] = React.useState("");
  const [selectedAttack, setSelectedAttack] = React.useState("");

  const imgRef = React.useRef(null);
  const leakRef = React.useRef(null);
  const pdfRef = React.useRef(null);
  const leakPdfRef = React.useRef(null);

  const addLog = React.useCallback((msg) => {
    setLogs((prev) => [`${new Date().toLocaleTimeString("zh-CN", { hour12: false })}  ${msg}`, ...prev].slice(0, 50));
  }, []);

  const appendLedger = React.useCallback((type, detail) => {
    setLedger((prev) => {
      const prevHash = prev.length ? prev[prev.length - 1].hash : "GENESIS";
      const event = {
        id: makeId("EVT"),
        ts: Date.now(),
        type,
        detail,
        prevHash,
      };
      event.hash = pseudoHash(`${event.id}-${event.ts}-${event.type}-${event.detail}-${prevHash}`);
      return [...prev, event].slice(-80);
    });
  }, []);

  React.useEffect(() => {
    fetch(`${API_BASE}/`)
      .then((r) => r.json())
      .then(() => setApiStatus("online"))
      .catch(() => setApiStatus("offline"));
  }, []);

  async function login(e) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    try {
      await fetch(`${API_BASE}/`).then((r) => r.json());
      const u = await postJson("/auth/login", { username: form.get("username"), password: form.get("password") });
      setUser(u);
      setStarted(true);
      setApiStatus("online");
      addLog(`用户登录: ${u.username}`);
      appendLedger("用户登录", `${u.username} 进入 ViewShield 控制台`);
      fetchUsers();
      fetchStats();
    } catch (err) {
      setApiStatus("offline");
      setError(`登录失败: ${String(err.message || err)}`);
    }
  }

  async function fetchUsers() {
    try {
      const res = await fetch(`${API_BASE}/admin/users`);
      const data = await res.json();
      setUsers(data.items || []);
    } catch {
      setUsers([]);
    }
  }

  async function fetchStats() {
    try {
      const res = await fetch(`${API_BASE}/admin/stats?last_n=100`);
      const data = await res.json();
      setStats(data);
    } catch {
      setStats(null);
    }
  }

  function requestAsset(asset) {
    if (!user) {
      setError("请先登录后再请求云端资产");
      return;
    }
    const session = {
      sessionId: makeId("SID"),
      policyId: makeId("POL"),
      token: `VS1.${pseudoHash(`${user.user_id}-${asset.id}-${Date.now()}`).slice(0, 10)}`,
      gateway: "EDGE-GW-01",
      strength: asset.level === "机密" ? "0.78" : "0.62",
      ttl: "3600s",
      payload: user.watermark_payload,
    };
    setCurrentAsset(asset);
    setCurrentSession(session);
    setActiveModule("watermark");
    addLog(`云边请求完成: ${asset.name}`);
    appendLedger("策略下发", `${asset.id} 绑定 ${session.sessionId}，匿名令牌 ${session.token}`);
  }

  async function embedImage() {
    const file = imgRef.current?.files?.[0];
    if (!file) return setError("请选择图片");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("watermark_payload", currentSession?.payload || user.watermark_payload);
    fd.append("user_id", user.user_id);
    try {
      const startedAt = performance.now();
      const data = await postForm("/embed", fd);
      data.preview = `${API_BASE}${data.output_url}`;
      data.session_id = currentSession?.sessionId || "local-session";
      data.policy_id = currentSession?.policyId || "default-policy";
      data.elapsed_ms = Math.round(performance.now() - startedAt);
      setEmbedResult(data);
      setWmImageUrl(data.preview);
      addLog("图片动态水印嵌入成功");
      appendLedger("水印嵌入", `图片 ${file.name} 完成动态染色，耗时 ${data.elapsed_ms}ms`);
    } catch (err) {
      setError(String(err.message || err));
    }
  }

  async function attack(kind) {
    if (!wmImageUrl) return setError("请先在动态水印工作台完成图片嵌入");
    setSelectedAttack(kind);
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.crossOrigin = "anonymous";
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = `${wmImageUrl}?t=${Date.now()}`;
    });

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (kind === "jpeg") {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
    } else if (kind === "scale") {
      canvas.width = Math.max(256, Math.floor(img.width * 0.9));
      canvas.height = Math.max(256, Math.floor(img.height * 0.9));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    } else {
      const sw = Math.floor(img.width * 0.96);
      const sh = Math.floor(img.height * 0.96);
      const sx = (img.width - sw) >> 1;
      const sy = (img.height - sh) >> 1;
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    }

    const blob = await new Promise((resolve) => {
      if (kind === "jpeg") canvas.toBlob((b) => resolve(b), "image/jpeg", 0.84);
      else canvas.toBlob((b) => resolve(b), "image/png", 0.97);
    });
    const file = new File([blob], `attack_${kind}.jpg`, { type: "image/jpeg" });
    setAttackFile(file);
    if (attackPreviewUrl) URL.revokeObjectURL(attackPreviewUrl);
    setAttackPreviewUrl(URL.createObjectURL(blob));
    addLog(`生成攻击样本: ${kind}`);
    appendLedger("攻击模拟", `生成 ${kind} 样本 ${file.name}`);
  }

  async function traceImage() {
    const file = leakRef.current?.files?.[0] || attackFile;
    if (!file) return setError("请上传泄露图或先生成攻击样本");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const data = await postForm("/extract", fd);
      data.trace_id = makeId("TR");
      data.session_id = currentSession?.sessionId || "unknown-session";
      setExtractResult(data);
      fetchStats();
      addLog(data.matched ? `图片溯源成功: ${data.user?.username} (${data.match_mode}, ${data.confidence || "-"})` : "图片溯源未命中");
      appendLedger("安全溯源", data.matched ? `图片样本命中 ${data.user?.username}，模式 ${data.match_mode}` : "图片样本未命中");
    } catch (err) {
      setError(String(err.message || err));
    }
  }

  async function embedPdf() {
    const file = pdfRef.current?.files?.[0];
    if (!file) return setError("请选择 PDF 文件");
    const fd = new FormData();
    fd.append("file", file);
    fd.append("watermark_payload", currentSession?.payload || user.watermark_payload);
    try {
      const startedAt = performance.now();
      const data = await postForm("/upload/pdf/embed", fd);
      data.preview = `${API_BASE}${data.output_url}`;
      data.session_id = currentSession?.sessionId || "local-session";
      data.elapsed_ms = Math.round(performance.now() - startedAt);
      setPdfEmbedResult(data);
      addLog("PDF动态水印嵌入成功");
      appendLedger("PDF 染色", `PDF ${file.name} 完成水印嵌入，耗时 ${data.elapsed_ms}ms`);
    } catch (err) {
      setError(String(err.message || err));
    }
  }

  async function tracePdf() {
    const file = leakPdfRef.current?.files?.[0];
    if (!file) return setError("请选择待溯源 PDF");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const data = await postForm("/upload/pdf/extract", fd);
      data.trace_id = makeId("TR");
      setPdfExtractResult(data);
      addLog(data.matched ? `PDF溯源成功: ${data.user?.username}` : "PDF溯源未命中");
      appendLedger("PDF 溯源", data.matched ? `PDF 样本命中 ${data.user?.username}` : "PDF 样本未命中");
    } catch (err) {
      setError(String(err.message || err));
    }
  }

  if (!started) {
    return <WelcomeScreen onStart={() => setStarted(true)} />;
  }

  if (!user) {
    return <LoginScreen onLogin={login} error={error} />;
  }

  const moduleProps = {
    stats,
    ledger,
    currentAsset,
    currentSession,
    setActiveModule,
    user,
    requestAsset,
    imgRef,
    pdfRef,
    leakRef,
    leakPdfRef,
    embedImage,
    embedPdf,
    attack,
    traceImage,
    tracePdf,
    embedResult,
    pdfEmbedResult,
    extractResult,
    pdfExtractResult,
    attackFile,
    attackPreviewUrl,
    selectedAttack,
    wmImageUrl,
    users,
    fetchUsers,
    fetchStats,
  };

  return (
    <div className="console-shell">
      <Sidebar activeModule={activeModule} setActiveModule={setActiveModule} user={user} onLogout={() => setUser(null)} />
      <div className="console-main">
        <AppHeader activeModule={activeModule} user={user} apiStatus={apiStatus} />
        <main className="console-content">
          {activeModule === "overview" && <OverviewModule {...moduleProps} />}
          {activeModule === "assets" && <AssetsModule {...moduleProps} />}
          {activeModule === "watermark" && <WatermarkModule {...moduleProps} />}
          {activeModule === "attack" && <AttackModule {...moduleProps} />}
          {activeModule === "trace" && <TraceModule {...moduleProps} />}
          {activeModule === "ledger" && <LedgerModule {...moduleProps} />}
        </main>
      </div>
      {error && <div className="error fixed" onClick={() => setError("")}>{error}</div>}
    </div>
  );
}
