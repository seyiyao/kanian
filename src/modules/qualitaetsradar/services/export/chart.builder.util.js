const { ChartJSNodeCanvas } = require('chartjs-node-canvas');

const ANSWER_COLORS = {
  Ja: '#1a73e8',
  Nein: '#d93025',
  Teilweise: '#f9ab00',
  'Nicht zutreffend': '#5f6368'
};

const FALLBACK_COLORS = [
  '#1a73e8',
  '#34a853',
  '#fbbc04',
  '#ea4335',
  '#9334e6',
  '#12b5cb'
];

function colorForLabel(label, index) {
  return ANSWER_COLORS[label] || FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

async function renderChart(config, width = 600, height = 400) {
  const canvas = new ChartJSNodeCanvas({
    width,
    height,
    backgroundColour: 'white'
  });

  return canvas.renderToBuffer(config);
}

module.exports = {
  renderChart,
  colorForLabel
};