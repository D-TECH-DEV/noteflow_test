export type NoteColor =
  'default' | 'lavender' | 'sage' | 'amber' | 'rose' | 'sky';

export interface Note {
  id: string;
  title: string;
  content: string;
  color: NoteColor;
  createdAt: Date;
  updatedAt: Date;
}
