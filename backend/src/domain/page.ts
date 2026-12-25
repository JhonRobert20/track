export const BLOCK_TYPES = ['h1', 'h2', 'p', 'bullet', 'todo'] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

export interface Block {
  id: string;
  type: BlockType;
  text: string;
  checked?: boolean;
}

export interface Page {
  id: string;
  /** null = página suelta del espacio de trabajo */
  projectId: string | null;
  title: string;
  blocks: Block[];
  createdAt: Date;
  updatedAt: Date;
}
