import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Note, NoteColor } from './interfaces/note.interface';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Injectable()
export class NotesService {
  private notes: Note[] = [];

  constructor() {
    this.resetToInitial();
  }

  /**
   * Initialise les données de démonstration avec 6 notes variées et réalistes
   */
  resetToInitial(): void {
    this.notes = [
      {
        id: 'note-1',
        title: 'Préparation de la démo DevFest',
        content:
          'Valider le pipeline CI/CD automatisé pour NoteFlow et tester la démonstration en direct sur scène.',
        color: 'lavender',
        createdAt: new Date('2026-11-20T10:15:00Z'),
        updatedAt: new Date('2026-11-20T10:15:00Z'),
      },
      {
        id: 'note-2',
        title: "Bonnes pratiques CI/CD avec l'IA",
        content:
          'Standardiser les workflows GitHub Actions avec des steps réutilisables entre NestJS et les autres stacks du projet.',
        color: 'sage',
        createdAt: new Date('2026-11-21T14:30:00Z'),
        updatedAt: new Date('2026-11-21T14:30:00Z'),
      },
      {
        id: 'note-3',
        title: 'Architecture logicielle propre',
        content:
          'Conserver un couplage faible entre le contrôleur web, les DTO de validation et le service de domaine singleton en mémoire.',
        color: 'amber',
        createdAt: new Date('2026-11-22T09:00:00Z'),
        updatedAt: new Date('2026-11-22T09:00:00Z'),
      },
      {
        id: 'note-4',
        title: 'Checklist de revue de code',
        content:
          '1. Typage strict TypeScript validé\n2. Protection des entrées avec ValidationPipe\n3. Tests unitaires et E2E au vert\n4. Rendu EJS fluide et responsive',
        color: 'sky',
        createdAt: new Date('2026-11-23T11:45:00Z'),
        updatedAt: new Date('2026-11-23T11:45:00Z'),
      },
      {
        id: 'note-5',
        title: 'Idées de micro-fonctionnalités',
        content:
          'Navigation au clavier avec la touche "/", recherche instantanée côté client et retour visuel discret lors des actions.',
        color: 'rose',
        createdAt: new Date('2026-11-24T08:20:00Z'),
        updatedAt: new Date('2026-11-24T08:20:00Z'),
      },
      {
        id: 'note-6',
        title: 'Sprint Review & Rétrospective',
        content:
          'Temps moyen de build réduit à 38 secondes sur les pipelines standardisés. Démo prête pour la présentation technique.',
        color: 'default',
        createdAt: new Date('2026-11-24T16:00:00Z'),
        updatedAt: new Date('2026-11-24T16:00:00Z'),
      },
    ];
  }

  /**
   * Récupère toutes les notes, éventuellement filtrées par mot-clé (titre ou contenu)
   */
  findAll(search?: string): Note[] {
    let result = [...this.notes];

    if (search && search.trim().length > 0) {
      const query = search.trim().toLowerCase();
      result = result.filter(
        (note) =>
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query),
      );
    }

    // Trier les notes par date de mise à jour / création la plus récente
    return result.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  /**
   * Recherche une note par son identifiant unique
   */
  findOne(id: string): Note | undefined {
    return this.notes.find((note) => note.id === id);
  }

  /**
   * Crée une nouvelle note
   */
  create(dto: CreateNoteDto): Note {
    const now = new Date();
    const newNote: Note = {
      id: randomUUID(),
      title: dto.title.trim(),
      content: dto.content.trim(),
      color: (dto.color as NoteColor) || 'default',
      createdAt: now,
      updatedAt: now,
    };

    this.notes.unshift(newNote);
    return newNote;
  }

  /**
   * Met à jour une note existante
   */
  update(id: string, dto: UpdateNoteDto): Note {
    const noteIndex = this.notes.findIndex((note) => note.id === id);
    if (noteIndex === -1) {
      throw new NotFoundException(
        `La note avec l'identifiant ${id} n'existe pas`,
      );
    }

    const current = this.notes[noteIndex];
    const updatedNote: Note = {
      ...current,
      title: dto.title !== undefined ? dto.title.trim() : current.title,
      content: dto.content !== undefined ? dto.content.trim() : current.content,
      color: dto.color !== undefined ? dto.color : current.color,
      updatedAt: new Date(),
    };

    this.notes[noteIndex] = updatedNote;
    return updatedNote;
  }

  /**
   * Supprime une note par son identifiant
   */
  remove(id: string): boolean {
    const initialLength = this.notes.length;
    this.notes = this.notes.filter((note) => note.id !== id);
    if (this.notes.length === initialLength) {
      throw new NotFoundException(
        `La note avec l'identifiant ${id} n'existe pas`,
      );
    }
    return true;
  }
}
