"use client";

import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

const performanceData = [
  { time: "09:00", latency: 1.2, matches: 4, tokens: 1200 },
  { time: "10:00", latency: 1.5, matches: 8, tokens: 2400 },
  { time: "11:00", latency: 0.9, matches: 15, tokens: 4100 },
  { time: "12:00", latency: 1.1, matches: 12, tokens: 3200 },
  { time: "13:00", latency: 1.8, matches: 6, tokens: 1800 },
  { time: "14:00", latency: 1.3, matches: 19, tokens: 5300 },
  { time: "15:00", latency: 1.0, matches: 22, tokens: 6200 },
];

export default function PerformanceChart() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 select-none">
      {/* AI Processing Latency Area Chart */}
      <Card glass hoverGlow>
        <CardHeader>
          <CardTitle className="text-sm font-bold text-text-main tracking-tight">AI Latency & Processing Speed</CardTitle>
          <CardDescription className="text-xs text-muted">Real-time telemetry tracking average Gemini response duration (seconds).</CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="latencyGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--cyan)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="var(--cyan)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.9)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid rgba(0, 0, 0, 0.08)",
                  borderRadius: "12px",
                  color: "#111111",
                  fontSize: "12px",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)"
                }}
                itemStyle={{ color: "var(--cyan)", fontWeight: "bold" }}
              />
              <Area
                type="monotone"
                dataKey="latency"
                stroke="var(--cyan)"
                fillOpacity={1}
                fill="url(#latencyGlow)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Embeddings Generated / Matches Found Bar Chart */}
      <Card glass hoverGlow>
        <CardHeader>
          <CardTitle className="text-sm font-bold text-text-main tracking-tight">Embeddings & Vectors Processed</CardTitle>
          <CardDescription className="text-xs text-muted">Volume of candidate matching transactions ingested into FAISS indexes.</CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.9)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid rgba(0, 0, 0, 0.08)",
                  borderRadius: "12px",
                  color: "#111111",
                  fontSize: "12px",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)"
                }}
                itemStyle={{ color: "var(--purple)", fontWeight: "bold" }}
                cursor={{ fill: 'rgba(0, 0, 0, 0.02)' }}
              />
              <Bar dataKey="matches" fill="var(--purple)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
