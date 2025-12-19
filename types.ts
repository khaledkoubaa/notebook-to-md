export interface Notebook {
  cells: Cell[];
  metadata: object;
  nbformat: number;
  nbformat_minor: number;
}

export type Cell = CodeCell | MarkdownCell | RawCell;

// Fix: Add a specific interface for cell metadata to allow for properties like 'tags'.
export interface CellMetadata {
  tags?: string[];
  [key: string]: any;
}

interface BaseCell {
  source: string | string[];
  metadata: CellMetadata;
}

export interface CodeCell extends BaseCell {
  cell_type: 'code';
  execution_count: number | null;
  outputs: Output[];
}

export interface MarkdownCell extends BaseCell {
  cell_type: 'markdown';
}

export interface RawCell extends BaseCell {
  cell_type: 'raw';
}

export type Output = ExecuteResult | DisplayData | Stream | ErrorOutput;

interface BaseOutput {
  output_type: string;
}

export interface ExecuteResult extends BaseOutput {
  output_type: 'execute_result';
  execution_count: number;
  data: Record<string, string[] | string>;
  metadata: object;
}

export interface DisplayData extends BaseOutput {
  output_type: 'display_data';
  data: Record<string, string[] | string>;
  metadata: object;
}

export interface Stream extends BaseOutput {
  output_type: 'stream';
  name: 'stdout' | 'stderr';
  text: string | string[];
}

export interface ErrorOutput extends BaseOutput {
  output_type: 'error';
  ename: string;
  evalue: string;
  traceback: string[];
}