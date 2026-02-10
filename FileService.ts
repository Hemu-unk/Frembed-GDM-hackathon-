
import JSZip from 'jszip';

export interface ProcessedFile {
  name: string;
  content: string;
  size: number;
  type: 'verilog' | 'vhdl' | 'systemverilog';
}

const ALLOWED_EXTENSIONS = ['.v', '.sv', '.vhd', '.vhdl'];
const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
const MAX_TOTAL_SIZE = 10 * 1024 * 1024; // 10MB

export class FileService {
  static async processFiles(
    rawFiles: File[], 
    onProgress: (status: string, percent: number) => void
  ): Promise<ProcessedFile[]> {
    let allFiles: { name: string; blob: Blob }[] = [];
    let totalSize = 0;

    // 1. Initial Collection & ZIP Extraction
    onProgress('Extracting archives...', 10);
    for (const file of rawFiles) {
      if (file.name.toLowerCase().endsWith('.zip')) {
        const zip = await JSZip.loadAsync(file);
        const entries = Object.keys(zip.files);
        
        for (const path of entries) {
          const entry = zip.files[path];
          if (entry.dir) continue;
          
          // Security: Path Traversal Protection
          // We flatten the structure and take only the filename
          const filename = path.split('/').pop() || '';
          if (!filename || filename.includes('..')) continue;

          const blob = await entry.async('blob');
          allFiles.push({ name: filename, blob });
          totalSize += blob.size;
        }
      } else {
        allFiles.push({ name: file.name, blob: file });
        totalSize += file.size;
      }
    }

    if (totalSize > MAX_TOTAL_SIZE) {
      throw new Error(`Total size (${(totalSize / 1024 / 1024).toFixed(1)}MB) exceeds limit of 10MB.`);
    }

    // 2. Validation and Normalization
    const processed: ProcessedFile[] = [];
    onProgress('Normalizing content...', 50);

    for (let i = 0; i < allFiles.length; i++) {
      const { name, blob } = allFiles[i];
      const ext = '.' + name.split('.').pop()?.toLowerCase();

      if (!ALLOWED_EXTENSIONS.includes(ext)) continue;
      if (blob.size > MAX_FILE_SIZE) {
        throw new Error(`File ${name} exceeds 2MB limit.`);
      }

      const rawContent = await blob.text();
      
      // UTF-8 Normalization and Line Ending Cleanup
      const normalizedContent = rawContent
        .normalize('NFC')
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n');

      const type = ext === '.v' ? 'verilog' : 
                   ext === '.sv' ? 'systemverilog' : 'vhdl';

      processed.push({
        name,
        content: normalizedContent,
        size: blob.size,
        type
      });

      onProgress(`Processing ${name}`, 50 + (i / allFiles.length) * 50);
    }

    if (processed.length === 0) {
      throw new Error('No valid HDL files found (.v, .sv, .vhd, .vhdl).');
    }

    return processed;
  }

  static formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }
}
