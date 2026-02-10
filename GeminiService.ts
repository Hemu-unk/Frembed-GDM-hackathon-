
import { GoogleGenAI } from "@google/genai";
import { AnalysisSummary, FeedbackModel, ChatMessage } from "./types";

export async function* streamFeedback(
  analysis: AnalysisSummary, 
  files: { name: string; content: string }[],
  onJsonFound: (json: Partial<FeedbackModel>) => void
) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-pro-preview";
  
  const systemInstruction = `You are the 'Silicon Architect Master', a senior FPGA/ASIC designer. 
  Your goal is to teach students high-performance RTL techniques.
  
  CRITICAL TECHNIQUES TO SUGGEST:
  1. THROUGHPUT: Pipelining, Loop Unrolling, Dataflow architectures.
  2. LATENCY: Register Retiming, Logic Depth reduction.
  3. AREA: Resource Sharing (time-multiplexing), Shift Register LUT (SRL) inference.
  4. POWER: Clock Enables vs Gated Clocks, Fixed-point bit-width tailoring.
  5. ADVANCED: SIMD/Vectorization, DSP48/BRAM inference patterns.

  FEEDBACK FORMAT:
  Wrap all structured data in ===JSON_START=== and ===JSON_END===.
  Use markdown for the conversational narrative.
  Be precise but encouraging. Explain the trade-offs (e.g., 'Adding a pipeline register increases throughput but adds 1 cycle of latency').`;

  const prompt = `
  FILES:
  ${files.map(f => `--- ${f.name} ---\n${f.content}`).join('\n\n')}

  ANALYSIS DATA:
  Top Module: ${analysis.top_candidate}
  Language: ${analysis.primary_language}
  Sequential Blocks: ${analysis.block_stats.sequential}
  
  Provide a detailed architectural report focusing on performance, resource sharing, and silicon safety.`;

  const result = await ai.models.generateContentStream({
    model,
    contents: prompt,
    config: { systemInstruction, temperature: 0.2 }
  });

  let fullBuffer = "";
  for await (const chunk of result) {
    const text = chunk.text;
    if (!text) continue;
    fullBuffer += text;
    
    const startTag = "===JSON_START===";
    const endTag = "===JSON_END===";
    
    if (fullBuffer.includes(startTag) && fullBuffer.includes(endTag)) {
      const parts = fullBuffer.split(endTag);
      for (let i = 0; i < parts.length - 1; i++) {
        const jsonPart = parts[i].split(startTag)[1];
        if (jsonPart) {
          try {
            const parsed = JSON.parse(jsonPart.trim());
            onJsonFound(parsed);
          } catch (e) { }
        }
      }
      fullBuffer = parts[parts.length - 1];
    }
    yield text;
  }
}

export async function* chatFollowUp(
  files: { name: string; content: string }[],
  feedback: Partial<FeedbackModel>,
  history: ChatMessage[],
  userMessage: string
) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-pro-preview";
  
  const systemInstruction = `You are the Silicon Architect Master. Answer follow-up questions about HDL optimization and hardware theory.`;
  const context = `Context: ${JSON.stringify(feedback.overview)}`;

  const contents = [...history.map(h => ({ role: h.role, parts: [{ text: h.text }] })), { role: 'user', parts: [{ text: context + "\n\n" + userMessage }] }];

  const result = await ai.models.generateContentStream({
    model,
    contents,
    config: { systemInstruction, temperature: 0.3 }
  });

  for await (const chunk of result) {
    yield chunk.text || "";
  }
}
