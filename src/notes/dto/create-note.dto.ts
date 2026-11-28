import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import type { NoteColor } from '../interfaces/note.interface';

export const ALLOWED_NOTE_COLORS: NoteColor[] = [
  'default',
  'lavender',
  'sage',
  'amber',
  'rose',
  'sky',
];

export class CreateNoteDto {
  @IsString({ message: 'Le titre doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'Le titre ne peut pas être vide' })
  @MaxLength(120, { message: 'Le titre ne doit pas dépasser 120 caractères' })
  title: string;

  @IsString({ message: 'Le contenu doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'Le contenu ne peut pas être vide' })
  content: string;

  @IsOptional()
  @IsIn(ALLOWED_NOTE_COLORS, {
    message: 'La couleur sélectionnée est invalide',
  })
  color?: NoteColor;
}
