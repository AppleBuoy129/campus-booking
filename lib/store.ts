// Stand-in for the midterm API's data (variant 0: lab equipment and loans).
// shortcut: in memory, so loans reset on restart or a new serverless instance; point API_BASE_URL at a real API to persist.
import type { Loan, Resource, Role } from './types';

type Item = Omit<Resource, 'availableUnits'>;

const item = (id: string, name: string, category: string, totalUnits: number, location: string, description: string): Item => ({
  id, name, category, totalUnits, location, description,
});

export const items: Item[] = [
  item('1', 'Digital Oscilloscope', 'Electronics', 6, 'Lab 1', 'Two-channel 100 MHz oscilloscope.'),
  item('2', 'Bench Power Supply', 'Electronics', 8, 'Lab 1', 'Adjustable 0-30 V DC supply.'),
  item('3', 'Digital Multimeter', 'Electronics', 15, 'Lab 1', 'Auto-ranging handheld multimeter.'),
  item('4', 'Function Generator', 'Electronics', 4, 'Lab 1', 'Sine, square and triangle waveforms.'),
  item('5', 'Arduino Uno Kit', 'Embedded', 20, 'Lab 2', 'Board, breadboard, sensors and jumper wires.'),
  item('6', 'Raspberry Pi 5 Kit', 'Embedded', 10, 'Lab 2', 'Board, power supply, SD card and case.'),
  item('7', 'Soldering Station', 'Tools', 5, 'Workshop', 'Temperature-controlled soldering iron.'),
  item('8', 'Logic Analyzer', 'Electronics', 3, 'Lab 2', '8-channel USB logic analyzer.'),
  item('9', 'DSLR Camera', 'Media', 2, 'Media Room', 'Camera with an 18-55 mm lens.'),
  item('10', 'VR Headset', 'Media', 3, 'Media Room', 'Standalone virtual reality headset.'),
  item('11', 'Projector', 'Media', 4, 'Office', 'Portable 1080p projector with HDMI.'),
  item('12', 'Thermal Camera', 'Tools', 1, 'Workshop', 'Handheld thermal imaging camera.'),
];

export const users: { id: string; username: string; password: string; role: Role }[] = [
  { id: 'u1', username: 'student1', password: 'pass1234', role: 'student' },
  { id: 'u2', username: 'staff1', password: 'pass1234', role: 'staff' },
];

const globalStore = globalThis as unknown as { loans?: Loan[] };
export const loans: Loan[] = (globalStore.loans ??= []);

export function withAvailability(i: Item): Resource {
  const out = loans.filter((l) => l.resourceId === i.id && l.status !== 'returned').reduce((n, l) => n + l.quantity, 0);
  return { ...i, availableUnits: i.totalUnits - out };
}
