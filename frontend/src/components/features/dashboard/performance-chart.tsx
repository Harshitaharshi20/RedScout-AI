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
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-bold text-text-primary">AI Latency & Processing Speed</CardTitle>
          <CardDescription>Real-time telemetry tracking average Gemini response duration (seconds).</CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="latencyGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-accent-cyan)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="var(--color-accent-cyan)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-subtle)" />
              <XAxis dataKey="time" stroke="var(--color-text-tertiary)" fontSize={10} />
              <YAxis stroke="var(--color-text-tertiary)" fontSize={10} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-bg-overlay)",
                  borderColor: "var(--color-border-default)",
                  borderRadius: "var(--radius-md)",
                  color: "var(--color-text-primary)",
                  fontSize: "12px",
                }}
              />
              <Area
                type="monotone"
                dataKey="latency"
                stroke="var(--color-accent-cyan)"
                fillOpacity={1}
                fill="url(#latencyGlow)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Embeddings Generated / Matches Found Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-bold text-text-primary">Embeddings & Vectors Processed</CardTitle>
          <CardDescription>Volume of candidate matching transactions ingested into FAISS indexes.</CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-subtle)" />
              <XAxis dataKey="time" stroke="var(--color-text-tertiary)" fontSize={10} />
              <YAxis stroke="var(--color-text-tertiary)" fontSize={10} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--color-bg-overlay)",
                  borderColor: "var(--color-border-default)",
                  borderRadius: "var(--radius-md)",
                  color: "var(--color-text-primary)",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="matches" fill="var(--color-brand-500)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
