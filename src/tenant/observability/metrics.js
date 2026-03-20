const client = require('prom-client');
client.collectDefaultMetrics();

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_ms',
  help: 'HTTP Request Dauer in ms',
  labelNames: ['method', 'route', 'status_code']
});

function metricsMiddleware(req, res, next) {
  const end = httpRequestDuration.startTimer();
  res.on('finish', () =>
    end({ method: req.method, route: req.path, status_code: res.statusCode })
  );
  next();
}

module.exports = { metricsMiddleware, client };
