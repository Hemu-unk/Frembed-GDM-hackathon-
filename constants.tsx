import { Assignment } from './types';

export const ASSIGNMENTS: Assignment[] = [
  // EASY
  {
    id: 'e1',
    title: 'Parametric Synchronous Counter',
    description: 'Design a generic N-bit counter with synchronous reset, load capability, and a "terminal count" output. Essential for building timers in embedded systems.',
    language: 'both',
    difficulty: 'Beginner',
    ports: [
      { name: 'clk', direction: 'input', width: '1', description: 'System clock' },
      { name: 'rst', direction: 'input', width: '1', description: 'Sync reset' },
      { name: 'load', direction: 'input', width: '1', description: 'Parallel load enable' },
      { name: 'd_in', direction: 'input', width: 'N', description: 'Load data' },
      { name: 'q_out', direction: 'output', width: 'N', description: 'Counter value' },
      { name: 'tc', direction: 'output', width: '1', description: 'Terminal count (all 1s)' }
    ],
    rubric: ['Zero-latency load', 'Synchronous clear', 'Parameterized bit-width', 'No inferred latches'],
    success_tip: 'VHDL Success: Use IE_NUMERIC.STD. Avoid the non-standard std_logic_arith package. Use "rising_edge(clk)" for cleaner synthesis results.'
  },
  {
    id: 'e2',
    title: 'PWM Signal Generator',
    description: 'Implement a Pulse Width Modulation (PWM) controller. Used in embedded systems for motor control and LED dimming.',
    language: 'both',
    difficulty: 'Beginner',
    ports: [
      { name: 'clk', direction: 'input', width: '1', description: 'Clock' },
      { name: 'duty', direction: 'input', width: '8', description: 'Duty cycle value' },
      { name: 'pwm_out', direction: 'output', width: '1', description: 'Output pulse' }
    ],
    rubric: ['Consistent frequency', 'Glitch-free transitions', 'Linear duty scaling', 'Resource-efficient comparison'],
    success_tip: 'Embedded Tip: In VHDL, use unsigned types for counters to avoid conversion overhead during comparisons. Ensure your reset state is defined to avoid motor glitches on power-up.'
  },
  // MEDIUM
  {
    id: 'm1',
    title: 'UART Transmitter (8N1)',
    description: 'Design a modular UART transmitter. This involves an FSM to handle Start, Data, and Stop bits at a specific baud rate.',
    language: 'verilog',
    difficulty: 'Intermediate',
    ports: [
      { name: 'clk', direction: 'input', width: '1', description: 'System clock' },
      { name: 'tx_start', direction: 'input', width: '1', description: 'Trigger transmission' },
      { name: 'data', direction: 'input', width: '8', description: 'Byte to send' },
      { name: 'tx_out', direction: 'output', width: '1', description: 'Serial output line' },
      { name: 'busy', direction: 'output', width: '1', description: 'High during transmission' }
    ],
    rubric: ['Correct FSM state logic', 'Accurate bit timing', 'Start/Stop bit alignment', 'Clean busy signal'],
    success_tip: 'Hardware Tip: Use a baud rate generator based on a counter. If clk is 50MHz and baud is 9600, your counter should wrap every 5208 cycles.'
  },
  {
    id: 'm2',
    title: 'Dual-Port Sync RAM',
    description: 'Implement a memory module allowing simultaneous read and write operations on different ports. Crucial for video buffers and network switch fabrics.',
    language: 'vhdl',
    difficulty: 'Intermediate',
    ports: [
      { name: 'clk', direction: 'input', width: '1', description: 'Clock' },
      { name: 'addr_a', direction: 'input', width: '10', description: 'Port A address' },
      { name: 'we_a', direction: 'input', width: '1', description: 'Port A write enable' },
      { name: 'data_in_a', direction: 'input', width: '32', description: 'Port A input' },
      { name: 'addr_b', direction: 'input', width: '10', description: 'Port B address' },
      { name: 'data_out_b', direction: 'output', width: '32', description: 'Port B output' }
    ],
    rubric: ['Independent port access', 'Synchronous write behavior', 'Memory inference efficiency', 'No address collision hazards'],
    success_tip: 'VHDL Best Practice: Define your memory as an array of std_logic_vector. Modern synthesis tools (Vivado/Quartus) will infer BRAM or Distributed RAM based on the array size.'
  },
  // HARD
  {
    id: 'h1',
    title: 'SPI Master Controller',
    description: 'Develop a modular SPI Master. Requires a clock divider module, a shift register module, and a master controller to manage Chip Select.',
    language: 'both',
    difficulty: 'Advanced',
    ports: [
      { name: 'clk', direction: 'input', width: '1', description: 'System clock' },
      { name: 'sclk', direction: 'output', width: '1', description: 'Serial clock' },
      { name: 'mosi', direction: 'output', width: '1', description: 'Master Out Slave In' },
      { name: 'miso', direction: 'input', width: '1', description: 'Master In Slave Out' },
      { name: 'cs_n', direction: 'output', width: '1', description: 'Active-low chip select' }
    ],
    rubric: ['Clock phase/polarity support', 'Modular hierarchy', 'Full-duplex shift logic', 'Setup/Hold time margin'],
    success_tip: 'Embedded Engineering: Ensure MOSI changes on one SCLK edge and MISO is sampled on the other. This prevents setup/hold violations across long PCB traces.'
  },
  {
    id: 'h2',
    title: 'Asynchronous FIFO (CDC)',
    description: 'The ultimate embedded test: cross data between two unrelated clock domains safely. Requires Gray coding for pointers and 2-flop synchronizers.',
    language: 'verilog',
    difficulty: 'Advanced',
    ports: [
      { name: 'wclk', direction: 'input', width: '1', description: 'Write domain clock' },
      { name: 'rclk', direction: 'input', width: '1', description: 'Read domain clock' },
      { name: 'wdata', direction: 'input', width: '16', description: 'Data to write' },
      { name: 'full', direction: 'output', width: '1', description: 'FIFO full' },
      { name: 'empty', direction: 'output', width: '1', description: 'FIFO empty' }
    ],
    rubric: ['Safe CDC (No metastability)', 'Gray code pointer sync', 'Accurate full/empty flags', 'Timing-resilient logic'],
    success_tip: 'Critical Safety: Never cross multi-bit signals directly. In VHDL/Verilog, use Gray code for pointers because only 1 bit changes at a time, making it safe for 2-flop synchronization.'
  }
];
