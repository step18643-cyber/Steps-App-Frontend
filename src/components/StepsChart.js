import { Line } from 'react-chartjs-2';
import 'chart.js/auto';

export default function StepsChart({ data }) {
  const labels = data.map(x => {
    const d = new Date(x.timestamp);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true })
      .replace(":", ".")
      .replace(" ", "");
  });
  const dataPoints = data.map(x => x.steps);

  const chartData = {
    labels,
    datasets: [{
      label: 'Steps',
      data: dataPoints,
      borderColor: '#4F46E5',
      backgroundColor: 'rgba(79,70,229,0.1)',
      fill: true,
      tension: 0.3
    }]
  };

  return (
    <div className="w-full">
      <Line data={chartData} />
    </div>
  );
}
