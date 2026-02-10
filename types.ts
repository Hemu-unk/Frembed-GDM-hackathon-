
export type Language = 'verilog' | 'vhdl' | 'systemverilog';

export interface Port {
  name: string;
  direction: 'input' | 'output' | 'inout';
  width: string;
  description: string;
}

export interface TestResult {
  name: string;
  passed: boolean;
  message: string;
  category: 'Functional' | 'Interface' | 'Timing';
}

export interface FSMState {
  name: string;
  transitions: Array<{ to: string; condition: string }>;
}

export interface FSM {
  name: string;
  states: FSMState[];
  current_state_reg: string;
}

export interface CDCCrossing {
  signal: string;
  from_clk: string;
  to_clk: string;
  type: 'single-bit' | 'multi-bit';
  unsafe: boolean;
  reason?: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  language: 'verilog' | 'vhdl' | 'both';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  ports: Port[];
  rubric: string[];
  success_tip?: string;
}

export interface VCDData {
  maxTime: number;
  signals: Array<{
    name: string;
    type: string;
    size: number;
    values: Array<{
      time: number;
      value: string;
    }>;
  }>;
}

export interface StaticWarning {
  id: string;
  category: 'latch' | 'blocking' | 'drivers' | 'loops' | 'cdc' | 'resource' | 'style' | 'timing';
  severity: 'info' | 'warning' | 'error';
  title: string;
  message: string;
  hardware_explanation: string;
  file: string;
  line?: number;
}

export interface SubmissionResult {
  id: string;
  timestamp: number;
  assignment_id?: string;
  top: string;
  language: string;
  files: Array<{ name: string; content: string }>;
  static_warnings: StaticWarning[];
  test_results: TestResult[];
  fsm?: FSM[];
  cdc?: CDCCrossing[];
  vcd?: VCDData;
  logic_depth?: Record<string, number>;
}

export interface AnalysisSummary {
  files: Array<{ name: string; line_count: number; lang: Language }>;
  primary_language: Language | 'mixed';
  modules: ModuleCandidate[];
  top_candidate: string;
  clocks: string[];
  resets: string[];
  reset_style: 'sync' | 'async' | 'unknown';
  reset_polarity: 'active-high' | 'active-low' | 'unknown';
  block_stats: {
    sequential: number;
    combinational: number;
  };
  static_warnings: StaticWarning[];
  fsm?: FSM[];
  cdc?: CDCCrossing[];
  logic_depth?: Record<string, number>;
}

export interface ModuleCandidate {
  name: string;
  file: string;
  type: 'module' | 'entity';
  ports: Port[];
  isInstantiated: boolean;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface CodeImprovement {
  title: string;
  file: string;
  line_start: number;
  line_end: number;
  original_snippet: string;
  improved_snippet: string;
  impact: string;
  explanation: string;
}

export interface FeedbackModel {
  overview?: {
    one_sentence_diagnosis: string;
  };
  code_improvements?: CodeImprovement[];
  must_fix_first?: Array<{
    title: string;
    why: string;
    example_fix: string;
    risk: string;
    file?: string;
    line_start?: number;
    line_end?: number;
  }>;
  optimization_coach?: Array<{
    title: string;
    suggestion: string;
    observations: string[];
    tradeoffs: string[];
  }>;
  concepts_to_learn?: Array<{
    concept: string;
    short_explanation: string;
    mini_exercise: string;
  }>;
}

export interface SubmissionSession {
  id: string;
  status: 'analyzing' | 'streaming' | 'done' | 'error';
  progress: string;
  raw_text: string;
  structured_feedback: Partial<FeedbackModel>;
  files: { name: string; content: string }[];
  chat: ChatMessage[];
}
