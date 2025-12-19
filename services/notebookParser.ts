import { Notebook, Cell, Output, Stream, ExecuteResult, DisplayData, ErrorOutput, CodeCell } from '../types';

export interface ParserOptions {
  includeCode: boolean;
  includeMarkdown: boolean;
  includeOutput: boolean;
  includeMetadata: boolean;
}

function processSource(source: string | string[]): string {
  if (Array.isArray(source)) {
    return source.join('').trim();
  }
  if (typeof source === 'string') {
    return source.trim();
  }
  return '';
}

function processOutputs(outputs: Output[]): string {
    if (!outputs || outputs.length === 0) {
        return '';
    }

    const outputTexts: string[] = [];

    outputs.forEach(output => {
        switch (output.output_type) {
            case 'stream':
                const streamOutput = output as Stream;
                const streamContent = processSource(streamOutput.text);
                if (streamContent) {
                    outputTexts.push(`[${streamOutput.name.toUpperCase()}]\n${streamContent}`);
                }
                break;
            
            case 'execute_result':
            case 'display_data':
                const dataOutput = output as ExecuteResult | DisplayData;
                if (dataOutput.data && dataOutput.data['text/plain']) {
                    const plainText = processSource(dataOutput.data['text/plain']);
                    if (plainText) {
                        outputTexts.push(plainText);
                    }
                }
                // Intentionally ignore other mime types like 'text/html' or 'image/png' to save tokens.
                break;
            
            case 'error':
                 const errorOutput = output as ErrorOutput;
                 outputTexts.push(`[ERROR: ${errorOutput.ename}]\n${errorOutput.evalue}`);
                 break;
        }
    });

    if (outputTexts.length === 0) {
        return '';
    }

    return `\n**Output:**\n\`\`\`\n${outputTexts.join('\n---\n')}\n\`\`\``;
}

export function parseNotebookToMarkdown(
    jsonContent: string, 
    options: ParserOptions = { includeCode: true, includeMarkdown: true, includeOutput: true, includeMetadata: true }
): string {
    const notebook: Notebook = JSON.parse(jsonContent);

    if (!notebook.cells || !Array.isArray(notebook.cells)) {
        throw new Error('Invalid notebook format: "cells" array not found.');
    }

    const markdownBlocks: string[] = [];
    let cellNumber = 0;

    notebook.cells.forEach((cell: Cell) => {
        // Option Check: Skip Code Cells
        if (cell.cell_type === 'code' && !options.includeCode) {
            return;
        }

        // Option Check: Skip Markdown Cells
        if (cell.cell_type === 'markdown' && !options.includeMarkdown) {
            return;
        }

        const source = processSource(cell.source);
        if (!source) {
            // Skip empty cells
            return;
        }

        cellNumber++;
        
        const cellTypeTitle = cell.cell_type.charAt(0).toUpperCase() + cell.cell_type.slice(1);
        const metaParts: string[] = [];

        // Option Check: Include Metadata
        if (options.includeMetadata) {
            if (cell.cell_type === 'code') {
                const codeCell = cell as CodeCell;
                if (codeCell.execution_count) {
                    metaParts.push(`exec: ${codeCell.execution_count}`);
                }
            }

            if (cell.metadata && Array.isArray(cell.metadata.tags) && cell.metadata.tags.length > 0) {
                 metaParts.push(`tags: ${cell.metadata.tags.join(', ')}`);
            }
        }

        const headerDetails = metaParts.length > 0 ? ` (${metaParts.join(' | ')})` : '';
        let block = `### Cell ${cellNumber}: ${cellTypeTitle}${headerDetails}\n\n`;


        switch (cell.cell_type) {
            case 'code':
                block += `\`\`\`python\n${source}\n\`\`\``;
                // Option Check: Include Outputs (only for code cells)
                if (options.includeOutput) {
                    block += processOutputs(cell.outputs);
                }
                break;
            case 'markdown':
                block += source;
                break;
            case 'raw':
                block += `\`\`\`\n${source}\n\`\`\``;
                break;
        }

        markdownBlocks.push(block);
    });

    return markdownBlocks.join('\n\n---\n\n');
}