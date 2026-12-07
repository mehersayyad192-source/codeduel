// import "@testing-library/jest-dom/vitest";
import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// jsdom has no Web Audio API. Give the sound effects a fake AudioContext so tests run.
class FakeAudioContext {
  constructor() {
    this.currentTime = 0;
    this.state = "running";
    this.destination = {};
  }
  createOscillator() {
    return {
      type: "sine",
      frequency: { value: 0 },
      connect() { return this; },
      start() {},
      stop() {},
    };
  }
  createGain() {
    return {
      gain: {
        value: 1,
        setValueAtTime() {},
        exponentialRampToValueAtTime() {},
      },
      connect() { return this; },
    };
  }
  resume() {
    return Promise.resolve();
  }
}

vi.stubGlobal("AudioContext", FakeAudioContext);
window.AudioContext = FakeAudioContext;