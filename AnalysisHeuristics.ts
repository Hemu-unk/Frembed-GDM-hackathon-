
import { AnalysisSummary, Port, Language, StaticWarning, FSM, CDCCrossing } from './types';

export interface TestResult {
  name: string;
  passed: boolean;
  message: string;
  category: 'Functional' | 'Interface' | 'Timing';
}

export function verifyLogic(files: { name: string; content: string }[], assignment: any): TestResult[] {
  const results: TestResult[] = [];
  const allCode = files.map(f => f.content).join('\n').toLowerCase();

  // 1. Interface Check
  assignment.ports.forEach((p: Port) => {
    const portRegex = new RegExp(`\\b${p.name}\\b`, 'i');
    const exists = portRegex.test(allCode);
    results.push({
      name: `Port Mapping: ${p.name}`,
      passed: exists,
      message: exists ? `Signal '${p.name}' is correctly declared.` : `Missing required port '${p.name}'.`,
      category: 'Interface'
    });
  });

  // 2. Functional Heuristics (Project Specific)
  if (assignment.id.includes('counter')) {
    const hasIncrement = /\+ ?1|count ?\+/.test(allCode);
    results.push({
      name: "Increment Logic",
      passed: hasIncrement,
      message: hasIncrement ? "Sequential increment detected." : "No '+1' operation found in counter logic.",
      category: 'Functional'
    });
  }

  if (assignment.id.includes('pwm')) {
    const hasComparison = />|<|==/.test(allCode);
    results.push({
      name: "Duty Cycle Comparator",
      passed: hasComparison,
      message: hasComparison ? "Magnitude comparator found." : "PWM requires a comparison between counter and duty cycle.",
      category: 'Functional'
    });
  }

  // 3. Reset Strategy
  const hasReset = /rst|reset/.test(allCode) && (allCode.includes('<= 0') || allCode.includes('<= \'0\''));
  results.push({
    name: "Global Reset Coverage",
    passed: hasReset,
    message: hasReset ? "Registers have deterministic initialization." : "Warning: Design may power up in an unknown state.",
    category: 'Timing'
  });

  return results;
}

export function analyzeHDL(files: { name: string; content: string }[]): AnalysisSummary {
  const summary: AnalysisSummary = {
    files: [],
    primary_language: 'verilog',
    modules: [],
    top_candidate: '',
    clocks: [],
    resets: [],
    reset_style: 'unknown',
    reset_polarity: 'unknown',
    block_stats: { sequential: 0, combinational: 0 },
    static_warnings: [],
    fsm: [],
    cdc: [],
    logic_depth: {}
  };

  files.forEach(file => {
    const code = file.content;
    const lines = code.split('\n');
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    let lang: Language = 'verilog';
    if (ext === 'vhd' || ext === 'vhdl') lang = 'vhdl';
    else if (ext === 'sv') lang = 'systemverilog';
    
    summary.files.push({ name: file.name, line_count: lines.length, lang });

    lines.forEach((line, idx) => {
      const operators = (line.match(/[+\-*/&|^~<>]=?/g) || []).length;
      if (operators > 4) {
        summary.logic_depth![`${file.name}:${idx + 1}`] = operators;
        summary.static_warnings.push({
          id: `depth_${file.name}_${idx}`,
          category: 'timing',
          severity: 'warning',
          title: 'Deep Combinational Path',
          message: `Line ${idx + 1} contains ${operators} operations.`,
          hardware_explanation: "Too much logic between registers limits your Fmax. Consider inserting a pipeline stage to break the path.",
          file: file.name,
          line: idx + 1
        });
      }
    });

    // Simple Module Parsing
    const modMatches = code.matchAll(/module\s+(\w+)/g);
    for (const m of modMatches) {
      summary.modules.push({ name: m[1], file: file.name, type: 'module', ports: [], isInstantiated: false });
    }
  });

  const activeLangs = Array.from(new Set(summary.files.map(f => f.lang)));
  summary.primary_language = activeLangs.length > 1 ? 'mixed' : activeLangs[0] as Language;
  summary.top_candidate = summary.modules[0]?.name || 'top';

  return summary;
}
