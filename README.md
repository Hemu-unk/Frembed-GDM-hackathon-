
# HDL Tutor & Autograder MVP

A full-stack platform for teaching FPGA design (VHDL/Verilog) with automated simulation, linting, and architectural coaching.

## Features
- **Simulation**: Runs Icarus Verilog (`iverilog`) and GHDL.
- **Autograding**: Hidden testbenches evaluate student logic.
- **Linter**: Detects latches, blocking assignments, and bad sensitivity lists.
- **Coach**: Heuristic-based suggestions for pipelining, parallelism, and throughput.
- **Waveform Viewer**: Built-in VCD parser and logic analyzer view.

## Quick Start
1. Ensure you have **Docker** and **Docker Compose** installed.
2. Run:
   ```bash
   docker-compose up --build
   ```
3. Access the web interface at `http://localhost:3000`.

## Adding Assignments
Assignments are stored in the `/assignments` folder. Each assignment needs:
1. `config.json`: Metadata, ports, and allowed language.
2. `tb_hidden.v` or `tb_hidden.vhd`: The instructor's testbench.
3. `rubric.md`: Educational criteria.

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind, Lucide Icons.
- **Backend**: FastAPI (Python), SQLite.
- **Tools**: Icarus Verilog, GHDL.

## Security Note
This MVP uses a basic subprocess runner. For production, the execution should be isolated using `nsjail` or a gVisor-based container to prevent filesystem or network access from untrusted HDL.
