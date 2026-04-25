"use client";

import { useState, useCallback, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";

interface ProxyData {
  ip: string;
  port: string;
  login: string;
  password: string;
  tag: string;
}

type Protocol = "http" | "socks";

function encodeBase64(str: string): string {
  if (typeof window !== "undefined") {
    return btoa(str);
  }
  return Buffer.from(str).toString("base64");
}

function generateShareUri(data: ProxyData, protocol: Protocol): string {
  const userInfo = encodeBase64(`${data.login}:${data.password}`);
  const tag = encodeURIComponent(data.tag || "My VPN");
  return `${protocol}://${userInfo}@${data.ip}:${data.port}#${tag}`;
}

function generateXrayConfig(data: ProxyData, protocol: Protocol): object {
  const outbound =
    protocol === "http"
      ? {
          tag: "proxy",
          protocol: "http",
          settings: {
            servers: [
              {
                address: data.ip,
                port: parseInt(data.port, 10),
                users: [
                  {
                    user: data.login,
                    pass: data.password,
                  },
                ],
              },
            ],
          },
        }
      : {
          tag: "proxy",
          protocol: "socks",
          settings: {
            servers: [
              {
                address: data.ip,
                port: parseInt(data.port, 10),
                users: [
                  {
                    user: data.login,
                    pass: data.password,
                  },
                ],
              },
            ],
          },
        };

  return {
    log: {
      loglevel: "warning",
    },
    dns: {
      servers: ["8.8.8.8", "8.8.4.4", "1.1.1.1"],
      queryStrategy: "UseIPv4",
    },
    inbounds: [
      {
        tag: "socks-in",
        protocol: "socks",
        listen: "127.0.0.1",
        port: 10808,
        settings: {
          auth: "noauth",
          udp: false,
        },
        sniffing: {
          enabled: true,
          destOverride: ["http", "tls"],
        },
      },
      {
        tag: "http-in",
        protocol: "http",
        listen: "127.0.0.1",
        port: 10809,
        settings: {},
      },
    ],
    outbounds: [
      outbound,
      {
        tag: "direct",
        protocol: "freedom",
        settings: {},
      },
      {
        tag: "block",
        protocol: "blackhole",
        settings: {},
      },
    ],
    routing: {
      domainStrategy: "AsIs",
      rules: [
        {
          type: "field",
          network: "udp",
          outboundTag: "direct",
        },
        {
          type: "field",
          ip: ["geoip:private"],
          outboundTag: "direct",
        },
      ],
    },
  };
}

// Icons
function ShieldIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function QrIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="3" height="3" />
    </svg>
  );
}

function BoltIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

function FileJsonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

export default function VpnGenerator() {
  const [proxyData, setProxyData] = useState<ProxyData>({
    ip: "",
    port: "",
    login: "",
    password: "",
    tag: "My VPN",
  });
  const [protocol, setProtocol] = useState<Protocol>("http");
  const [generatedUri, setGeneratedUri] = useState<string>("");
  const [xrayConfig, setXrayConfig] = useState<string>("");
  const [copied, setCopied] = useState<"uri" | "json" | null>(null);
  const [showResult, setShowResult] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  const handleChange = useCallback(
    (field: keyof ProxyData) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setProxyData((prev) => ({ ...prev, [field]: e.target.value }));
      setShowResult(false);
    },
    []
  );

  const isFormValid = proxyData.ip && proxyData.port && proxyData.login && proxyData.password;

  const handleGenerate = useCallback(() => {
    if (!isFormValid) return;

    const uri = generateShareUri(proxyData, protocol);
    const config = generateXrayConfig(proxyData, protocol);

    setGeneratedUri(uri);
    setXrayConfig(JSON.stringify(config, null, 2));
    setShowResult(true);
    setCopied(null);
  }, [proxyData, protocol, isFormValid]);

  const handleCopy = useCallback(
    async (text: string, type: "uri" | "json") => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
      } catch {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
      }
    },
    []
  );

  const handleDownloadQR = useCallback(() => {
    if (!qrRef.current) return;
    const svg = qrRef.current.querySelector("svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      if (ctx) {
        ctx.fillStyle = "#0a0a0f";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
      const link = document.createElement("a");
      link.download = "vpn-qr-code.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  }, []);

  const handleDownloadConfig = useCallback(() => {
    const blob = new Blob([xrayConfig], { type: "application/json" });
    const link = document.createElement("a");
    link.download = `xray-config-${proxyData.tag.replace(/\s+/g, "-").toLowerCase()}.json`;
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
  }, [xrayConfig, proxyData.tag]);

  return (
    <div className="relative z-10 w-full max-w-2xl mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 mb-6">
          <div className="text-indigo-400">
            <ShieldIcon />
          </div>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-white via-indigo-200 to-violet-200 bg-clip-text text-transparent mb-3">
          VPN Configurator
        </h1>
        <p className="text-[var(--color-text-muted)] text-base max-w-md mx-auto leading-relaxed">
          Generate proxy configurations for import into V2Box, Streisand, and other clients
        </p>
      </div>

      {/* Main Card */}
      <div className="glass-card p-6 sm:p-8 mb-6">
        {/* Protocol Selector */}
        <div className="mb-7">
          <label className="block text-sm font-medium text-[var(--color-text-muted)] mb-3 uppercase tracking-wider">
            Proxy Type
          </label>
          <div className="flex gap-3">
            {(["http", "socks"] as Protocol[]).map((p) => (
              <button
                key={p}
                onClick={() => {
                  setProtocol(p);
                  setShowResult(false);
                }}
                className={`protocol-badge cursor-pointer transition-all duration-200 ${
                  protocol === p
                    ? "!bg-indigo-500/20 !border-indigo-500/40 !text-indigo-300"
                    : "hover:bg-indigo-500/5"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    protocol === p ? "bg-indigo-400" : "bg-[var(--color-text-muted)]"
                  }`}
                />
                {p === "socks" ? "SOCKS5" : "HTTP"}
                {p === "http" && (
                  <span className="text-[10px] ml-1 px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full">
                    rec.
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Input Fields */}
        <div className="space-y-4 mb-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ip-address" className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">
                IP Address
              </label>
              <input
                id="ip-address"
                type="text"
                className="input-field"
                placeholder="95.164.201.171"
                value={proxyData.ip}
                onChange={handleChange("ip")}
              />
            </div>
            <div>
              <label htmlFor="port" className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">
                Port
              </label>
              <input
                id="port"
                type="text"
                className="input-field"
                placeholder="9824"
                value={proxyData.port}
                onChange={handleChange("port")}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="login" className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">
                Username
              </label>
              <input
                id="login"
                type="text"
                className="input-field"
                placeholder="username"
                value={proxyData.login}
                onChange={handleChange("login")}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">
                Password
              </label>
              <input
                id="password"
                type="text"
                className="input-field"
                placeholder="password"
                value={proxyData.password}
                onChange={handleChange("password")}
              />
            </div>
          </div>

          <div>
            <label htmlFor="tag" className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">
              Profile Name
              <span className="text-[var(--color-text-muted)] opacity-60 ml-1">(optional)</span>
            </label>
            <input
              id="tag"
              type="text"
              className="input-field"
              style={{ fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}
              placeholder="My VPN"
              value={proxyData.tag}
              onChange={handleChange("tag")}
            />
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={!isFormValid}
          className={`btn-primary w-full ${
            !isFormValid ? "opacity-40 cursor-not-allowed !transform-none !shadow-none" : ""
          }`}
        >
          <span><BoltIcon /></span>
          <span>Generate Configuration</span>
        </button>
      </div>

      {/* Result Card */}
      {showResult && generatedUri && (
        <div className="glass-card p-6 sm:p-8 fade-in-up">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CheckIcon />
            </div>
            <h2 className="text-lg font-semibold text-white">Конфигурация готова</h2>
          </div>

          {/* === METHOD 1: Xray JSON Config (recommended) === */}
          <div className="mb-8 p-5 rounded-xl bg-gradient-to-br from-indigo-500/5 to-violet-500/5 border border-indigo-500/15">
            <div className="flex items-center gap-2 mb-3">
              <FileJsonIcon />
              <h3 className="text-base font-semibold text-white">Method 1: Xray JSON Config</h3>
              <span className="text-[10px] px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-full font-medium">
                recommended
              </span>
            </div>
            <p className="text-sm text-[var(--color-text-muted)] mb-4 leading-relaxed">
              Full configuration with the correct protocol{" "}
              <span className="text-indigo-400 font-medium">
                {protocol === "http" ? "HTTP" : "SOCKS5"}
              </span>
              , configured DNS, and disabled UDP proxying. No timeouts.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleDownloadConfig}
                className="btn-primary flex-1 !py-3 !text-sm"
              >
                <span><DownloadIcon /></span>
                <span>Download .json file</span>
              </button>
              <button
                onClick={() => handleCopy(xrayConfig, "json")}
                className={`btn-secondary flex-1 !py-3 transition-all duration-200 ${
                  copied === "json"
                    ? "!bg-emerald-500/10 !border-emerald-500/30 !text-emerald-400 success-pulse"
                    : ""
                }`}
              >
                {copied === "json" ? (
                  <><CheckIcon /> Copied!</>
                ) : (
                  <><CopyIcon /> Copy JSON</>
                )}
              </button>
            </div>

            <div className="mt-4 pt-4 border-t border-[var(--color-border)]">
              <p className="text-sm text-[var(--color-text-muted)] mb-2 font-medium">How to import into V2Box:</p>
              <ol className="space-y-1.5 text-sm text-[var(--color-text-muted)] list-decimal list-inside">
                <li>Copy the JSON (button above)</li>
                <li>Open V2Box → <span className="text-indigo-400">Configs</span> → tap <span className="text-indigo-400">+</span></li>
                <li>Select <span className="text-indigo-400">&quot;Import from clipboard&quot;</span> or <span className="text-indigo-400">&quot;Add custom config&quot;</span></li>
                <li>Paste the config → save → connect 🎉</li>
              </ol>
            </div>
          </div>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--color-border)]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[var(--color-surface)] px-3 text-[var(--color-text-muted)]">or</span>
            </div>
          </div>

          {/* === METHOD 2: QR Code / URI === */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-1">
              <QrIcon />
              <h3 className="text-base font-semibold text-white">Method 2: QR Code / URI</h3>
            </div>

            {protocol === "http" && (
              <div className="flex items-start gap-2 mt-3 mb-4 p-3 rounded-lg bg-amber-500/5 border border-amber-500/15">
                <div className="text-amber-400 mt-0.5 shrink-0"><WarningIcon /></div>
                <p className="text-xs text-amber-300/80 leading-relaxed">
                  V2Box might not recognize the <code className="px-1 py-0.5 bg-amber-500/10 rounded text-amber-300">http://</code> link when scanning the QR code. If it fails, use Method 1 (JSON config).
                </p>
              </div>
            )}

            <div className="flex flex-col items-center mb-6">
              <div ref={qrRef} className="qr-glow p-5 bg-white rounded-2xl">
                <QRCodeSVG
                  value={generatedUri}
                  size={200}
                  level="M"
                  marginSize={1}
                  bgColor="#ffffff"
                  fgColor="#0a0a0f"
                />
              </div>
              <button onClick={handleDownloadQR} className="btn-secondary mt-4">
                <DownloadIcon />
                Download QR Code
              </button>
            </div>

            {/* URI Display */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">
                Import URI:
              </label>
              <div className="uri-display">{generatedUri}</div>
            </div>

            <button
              onClick={() => handleCopy(generatedUri, "uri")}
              className={`btn-secondary w-full transition-all duration-200 ${
                copied === "uri"
                  ? "!bg-emerald-500/10 !border-emerald-500/30 !text-emerald-400 success-pulse"
                  : ""
              }`}
            >
              {copied === "uri" ? (
                <><CheckIcon /> Copied!</>
              ) : (
                <><CopyIcon /> Copy URI</>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <p className="text-center text-xs text-[var(--color-text-muted)] mt-8 opacity-60">
        All data is processed locally in your browser.
        <br />
        Nothing is sent to the server.
      </p>
    </div>
  );
}
