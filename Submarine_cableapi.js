const http = require('http');
const WebSocket = require('ws');
const fetch = require('node-fetch');

const API_KEY = '7367f239-d8df-4c2c-88ec-3d7bcbe4a03f';
const IMO_LIST = [
  9811000, 7729057, 9383936, 7719179, 9742807,
  9923578, 9851737, 9937103, 8602000, 9182306, 9315147, 9294563, 9245794, 9241114, 9595618,
  9595620, 9385843, 9376878, 9323429, 9312509, 9253117, 9216705, 9315642, 9233650, 9321299,
  9234666, 9397145, 9250622, 9605190, 9334210, 9325037, 9294252, 9567659, 9285823, 9360233,
  9391763, 9237761, 9343390, 9605205, 9607863, 9315367, 9569669, 9623257, 9686352, 9625968,
  9828780, 9385037, 9804277, 9804289, 9416642, 9196632, 9416628, 9439058, 9728722, 9728693
];

// Create a simple HTTP server for WebSocket upgrade
const server = http.createServer();
const wss = new WebSocket.Server({ server });

function broadcast(data) {
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

// Poll Datalastic API for each IMO and broadcast all results
async function pollVessels() {
  const allVessels = [];
  for (const imo of IMO_LIST) {
    try {
      const url = `https://api.datalastic.com/api/v0/vessel?api-key=${API_KEY}&imo=${imo}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data && data.data) {
        allVessels.push(data.data);
      }
      console.log(`Received vessel data for IMO ${imo}:`, data);
    } catch (err) {
      console.error(`Vessel API fetch error for IMO ${imo}:`, err);
    }
  }
  // Broadcast all vessel data as an array
  broadcast(JSON.stringify({ vessels: allVessels }));
}

setInterval(pollVessels, 30000); // Poll every 30 seconds
pollVessels(); // Initial fetch

wss.on('connection', (ws) => {
  console.log('Browser client connected');
  ws.on('close', () => {
    console.log('Browser client disconnected');
  });
});

server.listen(8080, () => {
  console.log('WebSocket server for browsers running on ws://localhost:8080');
});