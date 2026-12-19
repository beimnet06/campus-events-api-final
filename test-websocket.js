import { io } from 'socket.io-client';

const socket = io('http://localhost:3000');

socket.on('connect', () => {
  console.log('Connected to Campus Fair WebSocket!');
  console.log('Socket ID:', socket.id);
});

socket.on('eventCreated', (event) => {
  console.log('New event received:', event);
});

socket.on('eventUpdated', (event) => {
  console.log('Updated event received:', event);
});

socket.on('connect_error', (error) => {
  console.error('Connection error:', error.message);
});
