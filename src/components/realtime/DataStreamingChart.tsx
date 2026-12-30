import React, { useMemo, useCallback, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Brush,
  ReferenceLine,
  Area,
  ComposedChart,
  Bar,
} from 'recharts';
import { SensorDataPoint } from './LiveDataDashboard';

export interface DataStreamingChartProps {
  data: SensorDataPoint[];
  height?: number;
  enableZoom?: boolean;
  enableBrush?: boolean;
  autoScale?: boolean;
  showTrendLine?: boolean;
  chartType?: 'line' | 'area' | 'bar' | 'combined';
  colors?: string[];
  onDataPointClick?: (point: SensorDataPoint) => void;
}

export const DataStreamingChart: React.FC<DataStreamingChartProps> = ({
  data,
  height = 400,
  enableZoom = false,
  enableBrush = false,
  autoScale = true,
  showTrendLine = false,
  chartType = 'line',
  colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00'],
  onDataPointClick,
}) => {
  const [brushStartIndex, setBrushStartIndex] = useState<number>();
  const [brushEndIndex, setBrushEndIndex] = useState<number>();

  // Transform data for Recharts
  const chartData = useMemo(() => {
    return data
      .sort((a, b) => a.timestamp - b.timestamp)
      .map(point => ({
        ...point,
        time: new Date(point.timestamp).toLocaleTimeString(),
        timestamp_formatted: new Date(point.timestamp).toISOString(),
      }));
  }, [data]);

  // Calculate statistics for trend line
  const statistics = useMemo(() => {
    if (!showTrendLine || data.length < 2) return null;

    const values = data.map(p => p.value);
    const timestamps = data.map(p => p.timestamp);
    
    // Simple linear regression
    const n = values.length;
    const sumX = timestamps.reduce((a, b) => a + b, 0);
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = timestamps.reduce((acc, x, i) => acc + x * values[i], 0);
    const sumXX = timestamps.reduce((acc, x) => acc + x * x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    return {
      slope,
      intercept,
      average: sumY / n,
      min: Math.min(...values),
      max: Math.max(...values),
    };
  }, [data, showTrendLine]);

  // Custom tooltip component
  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: SensorDataPoint & { time: string } }> }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as SensorDataPoint & { time: string };
      return (
        <div className="bg-background p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{`Device: ${data.deviceId}`}</p>
          <p className="text-sm text-muted-foreground">{`Time: ${data.time}`}</p>
          <p className="text-sm">{`Value: ${data.value.toFixed(2)} ${data.unit}`}</p>
          <p className={`text-sm ${
            data.quality === 'good' ? 'text-green-600' : 
            data.quality === 'warning' ? 'text-yellow-600' : 
            'text-red-600'
          }`}>
            Quality: {data.quality}
          </p>
        </div>
      );
    }
    return null;
  };

  // Handle data point click
  const handleClick = useCallback((data: { activePayload?: Array<{ payload: SensorDataPoint }> }) => {
    if (onDataPointClick) {
      const point = data?.activePayload?.[0]?.payload;
      if (point) onDataPointClick(point);
    }
  }, [onDataPointClick]);

  // Handle brush change for zooming
  const handleBrushChange = useCallback((brushData: { startIndex?: number; endIndex?: number }) => {
    setBrushStartIndex(brushData?.startIndex);
    setBrushEndIndex(brushData?.endIndex);
  }, []);

  // Get Y-axis domain
  const yAxisDomain = useMemo(() => {
    if (!autoScale || !statistics) {
      return ['auto', 'auto'];
    }
    
    const padding = (statistics.max - statistics.min) * 0.1;
    return [statistics.min - padding, statistics.max + padding];
  }, [autoScale, statistics]);

  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 20, right: 30, left: 20, bottom: 20 },
      onClick: handleClick,
    };

    const xAxisProps = {
      dataKey: "time",
      tick: { fontSize: 12 },
      interval: Math.max(1, Math.floor(chartData.length / 10)),
    };

    const yAxisProps = {
      domain: yAxisDomain,
      tick: { fontSize: 12 },
    };

    switch (chartType) {
      case 'area':
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area
              type="monotone"
              dataKey="value"
              stroke={colors[0]}
              fill={colors[0]}
              fillOpacity={0.3}
              strokeWidth={2}
            />
            {statistics && showTrendLine && (
              <ReferenceLine
                segment={[
                  { x: chartData[0]?.time, y: statistics.average },
                  { x: chartData[chartData.length - 1]?.time, y: statistics.average }
                ]}
                stroke="#ff0000"
                strokeDasharray="5 5"
                label="Average"
              />
            )}
          </ComposedChart>
        );

      case 'bar':
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar
              dataKey="value"
              fill={colors[0]}
              opacity={0.8}
            />
          </ComposedChart>
        );

      case 'combined':
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area
              type="monotone"
              dataKey="value"
              stroke={colors[0]}
              fill={colors[0]}
              fillOpacity={0.1}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={colors[1]}
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        );

      default: // line
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis {...xAxisProps} />
            <YAxis {...yAxisProps} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="value"
              stroke={colors[0]}
              strokeWidth={2}
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
              connectNulls={false}
            />
            {statistics && showTrendLine && (
              <ReferenceLine
                y={statistics.average}
                stroke="#ff0000"
                strokeDasharray="5 5"
                label="Average"
              />
            )}
          </LineChart>
        );
    }
  };

  if (!chartData.length) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        No data available
      </div>
    );
  }

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={height}>
        {renderChart()}
      </ResponsiveContainer>
      
      {enableBrush && chartData.length > 10 && (
        <ResponsiveContainer width="100%" height={60}>
          <LineChart data={chartData}>
            <Line
              type="monotone"
              dataKey="value"
              stroke={colors[0]}
              strokeWidth={1}
              dot={false}
            />
            <Brush
              dataKey="time"
              height={40}
              stroke={colors[0]}
              onChange={handleBrushChange}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      {statistics && (
        <div className="mt-4 grid grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="text-muted-foreground">Min</div>
            <div className="font-medium">{statistics.min.toFixed(2)}</div>
          </div>
          <div className="text-center">
            <div className="text-muted-foreground">Max</div>
            <div className="font-medium">{statistics.max.toFixed(2)}</div>
          </div>
          <div className="text-center">
            <div className="text-muted-foreground">Average</div>
            <div className="font-medium">{statistics.average.toFixed(2)}</div>
          </div>
          <div className="text-center">
            <div className="text-muted-foreground">Trend</div>
            <div className={`font-medium ${statistics.slope > 0 ? 'text-green-600' : statistics.slope < 0 ? 'text-red-600' : 'text-muted-foreground'}`}>
              {statistics.slope > 0.1 ? '↗' : statistics.slope < -0.1 ? '↘' : '→'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};