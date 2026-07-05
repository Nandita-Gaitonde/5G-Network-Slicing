import React, { useEffect, useMemo, useRef, useState } from "react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from "recharts";

/* =========================================================
   CLEAN WHITE ACADEMIC DASHBOARD
========================================================= */

const SLICE_META = {
  embb: {
    label: "eMBB",
    full: "Enhanced Mobile Broadband",
    color: "#2563eb",
  },

  urllc: {
    label: "URLLC",
    full: "Ultra Reliable Low Latency",
    color: "#059669",
  },

  mmtc: {
    label: "mMTC",
    full: "Massive Machine Type",
    color: "#7c3aed",
  },
};

export default function App() {
  const [connected, setConnected] = useState(false);

  const [metrics, setMetrics] = useState({
    embb: {},
    urllc: {},
    mmtc: {},
  });

  const [ml, setMl] = useState({
    anomalies: [],
    predictions: {},
  });

  const [history, setHistory] = useState([]);

  const [activeTab, setActiveTab] = useState("live");

  const wsRef = useRef(null);

  /* =====================================================
     WEBSOCKET
  ===================================================== */

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8765");

    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
    };

    ws.onclose = () => {
      setConnected(false);
    };

    ws.onerror = () => {
      setConnected(false);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === "metrics") {
          setMetrics(data.slices || {});
          setMl(data.ml || {});

          const ts = new Date().toLocaleTimeString();

          setHistory((prev) => [
            ...prev.slice(-30),

            {
              time: ts,

              embb_tput:
                data.slices?.embb?.throughput_mbps || 0,

              urllc_tput:
                data.slices?.urllc?.throughput_mbps || 0,

              mmtc_tput:
                data.slices?.mmtc?.throughput_mbps || 0,

              embb_lat:
                data.slices?.embb?.latency_ms || 0,

              urllc_lat:
                data.slices?.urllc?.latency_ms || 0,

              mmtc_lat:
                data.slices?.mmtc?.latency_ms || 0,

              embb_loss:
                data.slices?.embb?.packet_loss_pct || 0,

              urllc_loss:
                data.slices?.urllc?.packet_loss_pct || 0,

              mmtc_loss:
                data.slices?.mmtc?.packet_loss_pct || 0,
            },
          ]);
        }
      } catch (e) {
        console.error(e);
      }
    };

    return () => ws.close();
  }, []);

  /* =====================================================
     CONTROL EVENTS
  ===================================================== */

  const sendControl = (payload) => {
    if (
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN
    ) {
      wsRef.current.send(
        JSON.stringify({
          type: "control",
          ...payload,
        })
      );
    }
  };

  /* =====================================================
     RADAR DATA
  ===================================================== */

  const radarData = useMemo(() => {
    return [
      {
        metric: "Bandwidth",
        embb: 95,
        urllc: 55,
        mmtc: 20,
      },

      {
        metric: "Latency",
        embb: 65,
        urllc: 100,
        mmtc: 40,
      },

      {
        metric: "Reliability",
        embb: 70,
        urllc: 100,
        mmtc: 65,
      },

      {
        metric: "Scalability",
        embb: 55,
        urllc: 35,
        mmtc: 100,
      },

      {
        metric: "Density",
        embb: 40,
        urllc: 30,
        mmtc: 100,
      },
    ];
  }, []);

  /* =====================================================
     STYLES
  ===================================================== */

  const card =
    "bg-white rounded-2xl border border-gray-200 shadow-sm";

  const tab =
    "px-5 py-3 rounded-xl font-semibold text-lg transition-all";

  /* =====================================================
     UI
  ===================================================== */

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 p-8">
      {/* HEADER */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">
        <div>
          <h1 className="text-5xl font-extrabold tracking-tight text-gray-900">
            5G Network Slicing Dashboard
          </h1>

          <p className="text-gray-600 text-xl mt-3">
            AI-Enhanced Cloud Native Slice Monitoring
          </p>
        </div>

        <div
          className={`px-5 py-3 rounded-xl text-lg font-semibold border ${
            connected
              ? "bg-green-50 border-green-300 text-green-700"
              : "bg-red-50 border-red-300 text-red-700"
          }`}
        >
          {connected ? "LIVE CONNECTED" : "DISCONNECTED"}
        </div>
      </div>

      {/* SLICE CARDS */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {Object.entries(SLICE_META).map(([k, v]) => (
          <div key={k} className={`${card} p-6`}>
            <div className="flex items-center gap-4">
              <div
                className="w-5 h-5 rounded-full"
                style={{
                  backgroundColor: v.color,
                }}
              />

              <div>
                <div className="text-3xl font-bold">
                  {v.label}
                </div>

                <div className="text-gray-600 text-lg mt-1">
                  {v.full}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* TABS */}

      <div className="flex flex-wrap gap-3 mb-10">
        {[
          ["live", "Live Metrics"],
          ["throughput", "Throughput"],
          ["latency", "Latency"],
          ["isolation", "Isolation"],
          ["ai", "AI / ML"],
          ["radar", "QoS Radar"],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`${tab} ${
              activeTab === id
                ? "bg-blue-600 text-white"
                : "bg-white border border-gray-300 text-gray-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* =====================================================
         LIVE TAB
      ===================================================== */}

      {activeTab === "live" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {Object.entries(metrics).map(([k, m]) => (
            <div
              key={k}
              className={`${card} p-6`}
            >
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{
                    backgroundColor:
                      SLICE_META[k].color,
                  }}
                />

                <div className="text-3xl font-bold">
                  {SLICE_META[k].label}
                </div>
              </div>

              <div className="space-y-4">
                <Metric
                  label="Throughput"
                  value={`${m.throughput_mbps || 0} Mbps`}
                />

                <Metric
                  label="Latency"
                  value={`${m.latency_ms || 0} ms`}
                />

                <Metric
                  label="Packet Loss"
                  value={`${m.packet_loss_pct || 0}%`}
                />

                <Metric
                  label="Sessions"
                  value={`${m.active_sessions || 0}`}
                />

                <Metric
                  label="Utilisation"
                  value={`${m.utilisation_pct || 0}%`}
                />

                <Metric
                  label="Jitter"
                  value={`${m.jitter_ms || 0} ms`}
                />
              </div>

              <div className="mt-6 border-t pt-5">
                <div className="text-xl font-bold mb-3">
                  AI Prediction
                </div>

                <div className="text-lg text-gray-700">
                  EWMA Latency:{" "}
                  {
                    ml.predictions?.[k]
                      ?.ewma_lat
                  }{" "}
                  ms
                </div>

                <div className="text-lg text-gray-700 mt-2">
                  EWMA Throughput:{" "}
                  {
                    ml.predictions?.[k]
                      ?.ewma_tput
                  }{" "}
                  Mbps
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* =====================================================
         THROUGHPUT TAB
      ===================================================== */}

      {activeTab === "throughput" && (
        <div className={`${card} p-6`}>
          <h2 className="text-4xl font-extrabold text-gray-900 mb-6">
            Slice Throughput Analysis
          </h2>

          <div style={{ width: "100%", height: 520 }}>
            <ResponsiveContainer>
              <AreaChart data={history}>
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="time" />

                <YAxis />

                <Tooltip />

                <Legend />

                <Area
                  type="monotone"
                  dataKey="embb_tput"
                  stroke={SLICE_META.embb.color}
                  fill={SLICE_META.embb.color}
                  fillOpacity={0.2}
                  name="eMBB"
                />

                <Area
                  type="monotone"
                  dataKey="urllc_tput"
                  stroke={SLICE_META.urllc.color}
                  fill={SLICE_META.urllc.color}
                  fillOpacity={0.2}
                  name="URLLC"
                />

                <Area
                  type="monotone"
                  dataKey="mmtc_tput"
                  stroke={SLICE_META.mmtc.color}
                  fill={SLICE_META.mmtc.color}
                  fillOpacity={0.2}
                  name="mMTC"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* =====================================================
         LATENCY TAB
      ===================================================== */}

      {activeTab === "latency" && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className={`${card} p-6`}>
            <h2 className="text-4xl font-extrabold text-gray-900 mb-6">
              Latency Analysis
            </h2>

            <div style={{ width: "100%", height: 480 }}>
              <ResponsiveContainer>
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="time" />

                  <YAxis />

                  <Tooltip />

                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="embb_lat"
                    stroke={SLICE_META.embb.color}
                    strokeWidth={3}
                    name="eMBB"
                  />

                  <Line
                    type="monotone"
                    dataKey="urllc_lat"
                    stroke={SLICE_META.urllc.color}
                    strokeWidth={3}
                    name="URLLC"
                  />

                  <Line
                    type="monotone"
                    dataKey="mmtc_lat"
                    stroke={SLICE_META.mmtc.color}
                    strokeWidth={3}
                    name="mMTC"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={`${card} p-6`}>
            <h2 className="text-4xl font-extrabold text-gray-900 mb-6">
              Packet Loss
            </h2>

            <div style={{ width: "100%", height: 480 }}>
              <ResponsiveContainer>
                <BarChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="time" />

                  <YAxis />

                  <Tooltip />

                  <Legend />

                  <Bar
                    dataKey="embb_loss"
                    fill={SLICE_META.embb.color}
                    name="eMBB"
                  />

                  <Bar
                    dataKey="urllc_loss"
                    fill={SLICE_META.urllc.color}
                    name="URLLC"
                  />

                  <Bar
                    dataKey="mmtc_loss"
                    fill={SLICE_META.mmtc.color}
                    name="mMTC"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
         ISOLATION TAB
      ===================================================== */}

      {activeTab === "isolation" && (
        <div className="space-y-6">
          <div className={`${card} p-6`}>
            <h2 className="text-4xl font-extrabold text-gray-900 mb-6">
              Slice Isolation Demonstration
            </h2>

            <div className="flex flex-wrap gap-4">
              <button
                className="px-6 py-4 bg-blue-600 text-white rounded-xl text-lg font-semibold"
                onClick={() =>
                  sendControl({
                    scenario: "stadium",
                  })
                }
              >
                Stress eMBB
              </button>

              <button
                className="px-6 py-4 bg-green-600 text-white rounded-xl text-lg font-semibold"
                onClick={() =>
                  sendControl({
                    scenario: "hospital",
                  })
                }
              >
                Stress URLLC
              </button>

              <button
                className="px-6 py-4 bg-purple-600 text-white rounded-xl text-lg font-semibold"
                onClick={() =>
                  sendControl({
                    scenario: "factory",
                  })
                }
              >
                Stress mMTC
              </button>

              <button
                className="px-6 py-4 bg-gray-700 text-white rounded-xl text-lg font-semibold"
                onClick={() =>
                  sendControl({
                    scenario: "idle",
                  })
                }
              >
                Reset
              </button>
            </div>
          </div>

          <div className={`${card} p-6`}>
            <div style={{ width: "100%", height: 520 }}>
              <ResponsiveContainer>
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="time" />

                  <YAxis />

                  <Tooltip />

                  <Legend />

                  <Line
                    dataKey="embb_tput"
                    stroke={SLICE_META.embb.color}
                    strokeWidth={4}
                    name="eMBB"
                  />

                  <Line
                    dataKey="urllc_tput"
                    stroke={SLICE_META.urllc.color}
                    strokeWidth={4}
                    name="URLLC"
                  />

                  <Line
                    dataKey="mmtc_tput"
                    stroke={SLICE_META.mmtc.color}
                    strokeWidth={4}
                    name="mMTC"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
         AI TAB
      ===================================================== */}

      {activeTab === "ai" && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className={`${card} p-6`}>
            <h2 className="text-4xl font-extrabold text-gray-900 mb-6">
              Anomaly Detection
            </h2>

            <div className="space-y-4 max-h-[520px] overflow-auto">
              {ml.anomalies?.length > 0 ? (
                ml.anomalies.map((a, i) => (
                  <div
                    key={i}
                    className={`p-5 rounded-xl border ${
                      a.severity === "HIGH"
                        ? "bg-red-50 border-red-300"
                        : "bg-yellow-50 border-yellow-300"
                    }`}
                  >
                    <div className="text-2xl font-bold">
                      {a.slice} — {a.metric}
                    </div>

                    <div className="text-lg mt-2">
                      Z-Score: {a.z_score}
                    </div>

                    <div className="text-lg mt-1">
                      Current Value: {a.value}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xl text-gray-600">
                  No anomalies detected.
                </div>
              )}
            </div>
          </div>

          <div className={`${card} p-6`}>
            <h2 className="text-4xl font-extrabold text-gray-900 mb-6">
              AI / ML Insights
            </h2>

            <div className="space-y-5 text-xl text-gray-700">
              <p>
                • EWMA smoothing stabilizes noisy
                network telemetry.
              </p>

              <p>
                • Z-score anomaly detection identifies
                abnormal traffic patterns.
              </p>

              <p>
                • AR(5) prediction forecasts future
                network behavior.
              </p>

              <p>
                • Slice isolation maintains QoS under
                congestion.
              </p>

              <p>
                • AI-assisted orchestration enables
                adaptive slice optimization.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
         RADAR TAB
      ===================================================== */}

      {activeTab === "radar" && (
        <div className={`${card} p-6`}>
          <h2 className="text-4xl font-extrabold text-gray-900 mb-6">
            QoS Slice Radar
          </h2>

          <div style={{ width: "100%", height: 620 }}>
            <ResponsiveContainer>
              <RadarChart data={radarData}>
                <PolarGrid />

                <PolarAngleAxis dataKey="metric" />

                <PolarRadiusAxis />

                <Radar
                  name="eMBB"
                  dataKey="embb"
                  stroke={SLICE_META.embb.color}
                  fill={SLICE_META.embb.color}
                  fillOpacity={0.2}
                />

                <Radar
                  name="URLLC"
                  dataKey="urllc"
                  stroke={SLICE_META.urllc.color}
                  fill={SLICE_META.urllc.color}
                  fillOpacity={0.2}
                />

                <Radar
                  name="mMTC"
                  dataKey="mmtc"
                  stroke={SLICE_META.mmtc.color}
                  fill={SLICE_META.mmtc.color}
                  fillOpacity={0.2}
                />

                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   METRIC COMPONENT
========================================================= */

function Metric({ label, value }) {
  return (
    <div className="border border-gray-200 rounded-xl p-4">
      <div className="text-lg text-gray-600">
        {label}
      </div>

      <div className="text-3xl font-bold mt-2">
        {value}
      </div>
    </div>
  );
}
