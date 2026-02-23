// ws.test.js - Unit tests for ws.js (WebSocket logic)
import { connectWebSocket } from '../js/ws.js';

global.WebSocket = jest.fn(() => ({
  onopen: null,
  onmessage: null,
  onclose: null,
  send: jest.fn(),
  close: jest.fn()
}));

describe('WebSocket', () => {
  it('connects and sets up handlers', () => {
    connectWebSocket();
    expect(WebSocket).toHaveBeenCalledWith(expect.stringContaining('/ws/contacts'));
  });
});
