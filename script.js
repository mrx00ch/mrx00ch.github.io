const sensors = [
  { key: 'temperature', label: 'Temperature', unit: '°C', min: 18, max: 32, value: 26.0 },
  { key: 'humidity', label: 'Humidity', unit: '%', min: 45, max: 70, value: 61 },
  { key: 'ammonia', label: 'Ammonia', unit: 'ppm', min: 0, max: 20, value: 8 },
  { key: 'co2', label: 'CO₂', unit: 'ppm', min: 400, max: 3000, value: 1450 }
];

const devices = [
  { name: 'Ventilation Fans', on: true },
  { name: 'Heaters', on: false },
  { name: 'Cooling Pads', on: false },
  { name: 'Water Pump', on: true },
  { name: 'Feed Line Motor', on: true },
  { name: 'Lights', on: true }
];

const sensorGrid = document.getElementById('sensorGrid');
const deviceControls = document.getElementById('deviceControls');
const eventLog = document.getElementById('eventLog');
const alerts = document.getElementById('alerts');
const systemStatus = document.getElementById('systemStatus');
const setpointForm = document.getElementById('setpointForm');

function logEvent(message) {
  const item = document.createElement('li');
  item.textContent = `${new Date().toLocaleTimeString()} - ${message}`;
  eventLog.prepend(item);

  while (eventLog.children.length > 25) {
    eventLog.removeChild(eventLog.lastChild);
  }
}

function evaluateStatus() {
  const warnings = [];

  for (const sensor of sensors) {
    if (sensor.value < sensor.min || sensor.value > sensor.max) {
      warnings.push(`${sensor.label} out of range (${sensor.value}${sensor.unit})`);
    }
  }

  if (warnings.length === 0) {
    alerts.innerHTML = '<span>No active alerts.</span>';
    systemStatus.textContent = 'System: Stable';
    systemStatus.style.background = '#eaf7ee';
    systemStatus.style.color = '#0c7135';
    return;
  }

  alerts.innerHTML = warnings
    .map((w) => `<div class="${w.includes('Ammonia') ? 'alert' : 'warning'}">${w}</div>`)
    .join('');

  systemStatus.textContent = `System: ${warnings.length} Alert(s)`;
  systemStatus.style.background = '#fff2f2';
  systemStatus.style.color = '#9b1b1b';
}

function renderSensors() {
  sensorGrid.innerHTML = '';
  const template = document.getElementById('sensorTemplate');

  for (const sensor of sensors) {
    const node = template.content.cloneNode(true);
    node.querySelector('h3').textContent = sensor.label;
    node.querySelector('.value').textContent = `${sensor.value}${sensor.unit}`;
    node.querySelector('.range').textContent = `Safe range: ${sensor.min}–${sensor.max}${sensor.unit}`;
    sensorGrid.appendChild(node);
  }
}

function renderDevices() {
  deviceControls.innerHTML = '';
  const template = document.getElementById('deviceTemplate');

  devices.forEach((device, index) => {
    const node = template.content.cloneNode(true);
    node.querySelector('.device-name').textContent = device.name;
    const btn = node.querySelector('.toggle-btn');
    btn.dataset.state = device.on ? 'on' : 'off';
    btn.textContent = device.on ? 'ON' : 'OFF';

    btn.addEventListener('click', () => {
      devices[index].on = !devices[index].on;
      logEvent(`${device.name} switched ${devices[index].on ? 'ON' : 'OFF'}.`);
      renderDevices();
    });

    deviceControls.appendChild(node);
  });
}

setpointForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const targetTemp = Number(document.getElementById('targetTemp').value);
  const targetHumidity = Number(document.getElementById('targetHumidity').value);

  sensors.find((s) => s.key === 'temperature').value = targetTemp;
  sensors.find((s) => s.key === 'humidity').value = targetHumidity;

  logEvent(`Setpoints applied: ${targetTemp}°C / ${targetHumidity}% RH.`);
  renderSensors();
  evaluateStatus();
});

function driftSensors() {
  sensors.forEach((sensor) => {
    const drift = (Math.random() - 0.5) * (sensor.key === 'co2' ? 120 : sensor.key === 'ammonia' ? 1.2 : 0.6);
    const next = sensor.value + drift;
    sensor.value = Number(next.toFixed(sensor.key === 'temperature' ? 1 : 0));
  });

  renderSensors();
  evaluateStatus();
}

renderSensors();
renderDevices();
evaluateStatus();
logEvent('Dashboard initialized.');

setInterval(driftSensors, 5000);
