import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import type { NoteColor } from '../interfaces/note.interface';
import { ALLOWED_NOTE_COLORS } from './create-note.dto';

export class UpdateNoteDto {
  @IsOptional()
  @IsString({ message: 'Le titre doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'Le titre ne peut pas être vide' })
  @MaxLength(120, { message: 'Le titre ne doit pas dépasser 120 caractères' })
  title?: string;

  @IsOptional()
  @IsString({ message: 'Le contenu doit être une chaîne de caractères' })
  @IsNotEmpty({ message: 'Le contenu ne peut pas être vide' })
  content?: string;

  @IsOptional()
  @IsIn(ALLOWED_NOTE_COLORS, {
    message: 'La couleur sélectionnée est invalide',
  })
  color?: NoteColor;
}
