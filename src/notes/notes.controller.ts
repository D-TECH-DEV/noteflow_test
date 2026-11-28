import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Render,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import type { NoteColor } from './interfaces/note.interface';

export interface ColorOption {
  value: NoteColor;
  label: string;
  bgClass: string;
  dotColor: string;
}

export const COLOR_OPTIONS: ColorOption[] = [
  {
    value: 'default',
    label: 'Blanc crème',
    bgClass: 'note-color-default',
    dotColor: '#e5e7eb',
  },
  {
    value: 'lavender',
    label: 'Lavande',
    bgClass: 'note-color-lavender',
    dotColor: '#c7d2fe',
  },
  {
    value: 'sage',
    label: 'Sauge',
    bgClass: 'note-color-sage',
    dotColor: '#bbf7d0',
  },
  {
    value: 'amber',
    label: 'Pêche',
    bgClass: 'note-color-amber',
    dotColor: '#fed7aa',
  },
  {
    value: 'rose',
    label: 'Rose poudré',
    bgClass: 'note-color-rose',
    dotColor: '#fecdd3',
  },
  {
    value: 'sky',
    label: 'Ciel doux',
    bgClass: 'note-color-sky',
    dotColor: '#bae6fd',
  },
];

@Controller()
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  /**
   * Helper pour formater les dates en français de manière sobre et lisible
   */
  private formatDate(date: Date): string {
    const d = new Date(date);
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(d);
  }

  /**
   * Page principale : affichage des notes, recherche et statistiques
   */
  @Get()
  @Render('index')
  getHomePage(@Query('q') query?: string) {
    const searchQuery = query ? query.trim() : '';
    const notes = this.notesService.findAll(searchQuery);
    const totalCount = this.notesService.findAll().length;

    return {
      notes,
      searchQuery,
      totalCount,
      filteredCount: notes.length,
      colors: COLOR_OPTIONS,
      formatDate: (date: Date) => this.formatDate(date),
    };
  }

  /**
   * Alias de la page principale
   */
  @Get('notes')
  getNotesAlias(@Res() res: Response, @Query('q') query?: string) {
    if (query) {
      return res.redirect(`/?q=${encodeURIComponent(query)}`);
    }
    return res.redirect('/');
  }

  /**
   * Création d'une note (Formulaire HTML standard ou appel API)
   */
  @Post('notes')
  createNote(
    @Body() createNoteDto: CreateNoteDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const createdNote = this.notesService.create(createNoteDto);

    if (
      req.xhr ||
      req.headers.accept?.includes('application/json') ||
      req.is('json')
    ) {
      return res.status(HttpStatus.CREATED).json({
        success: true,
        note: createdNote,
      });
    }

    return res.redirect('/');
  }

  /**
   * Modification d'une note existante
   */
  @Post('notes/:id')
  updateNote(
    @Param('id') id: string,
    @Body() updateNoteDto: UpdateNoteDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const updatedNote = this.notesService.update(id, updateNoteDto);

    if (
      req.xhr ||
      req.headers.accept?.includes('application/json') ||
      req.is('json')
    ) {
      return res.status(HttpStatus.OK).json({
        success: true,
        note: updatedNote,
      });
    }

    return res.redirect('/');
  }

  /**
   * Suppression d'une note (Formulaire HTML standard POST)
   */
  @Post('notes/:id/delete')
  deleteNoteHtml(
    @Param('id') id: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    this.notesService.remove(id);

    if (
      req.xhr ||
      req.headers.accept?.includes('application/json') ||
      req.is('json')
    ) {
      return res.status(HttpStatus.OK).json({
        success: true,
        id,
      });
    }

    return res.redirect('/');
  }

  // --- Endpoints JSON pour interactivité fluide & tests API ---

  @Get('api/notes')
  apiGetNotes(@Query('q') query?: string) {
    return this.notesService.findAll(query);
  }

  @Get('api/notes/:id')
  apiGetNote(@Param('id') id: string) {
    return this.notesService.findOne(id);
  }

  @Delete('api/notes/:id')
  @HttpCode(HttpStatus.OK)
  apiDeleteNote(@Param('id') id: string) {
    this.notesService.remove(id);
    return { success: true, id };
  }
}
