import { Test, TestingModule } from '@nestjs/testing';
import { NotesController } from './notes.controller';
import { NotesService } from './notes.service';
import type { Request, Response } from 'express';

describe('NotesController', () => {
  let controller: NotesController;
  let service: NotesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotesController],
      providers: [NotesService],
    }).compile();

    controller = module.get<NotesController>(NotesController);
    service = module.get<NotesService>(NotesService);
    service.resetToInitial();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
    expect(service).toBeDefined();
  });

  describe('getHomePage', () => {
    it('devrait retourner le modèle pour le template index', () => {
      const result = controller.getHomePage();
      expect(result).toHaveProperty('notes');
      expect(result).toHaveProperty('searchQuery', '');
      expect(result).toHaveProperty('totalCount', 6);
      expect(result).toHaveProperty('filteredCount', 6);
      expect(result).toHaveProperty('colors');
      expect(result).toHaveProperty('formatDate');
      expect(typeof result.formatDate).toBe('function');
    });

    it('devrait filtrer les notes selon le paramètre q', () => {
      const result = controller.getHomePage('DevFest');
      expect(result.searchQuery).toBe('DevFest');
      expect(result.filteredCount).toBeGreaterThanOrEqual(1);
      expect(result.totalCount).toBe(6);
    });
  });

  describe('createNote', () => {
    it('devrait rediriger vers / après création via un formulaire HTML classique', () => {
      const mockReq = {
        xhr: false,
        headers: {},
        is: () => false,
      } as unknown as Request;
      const mockRes = {
        redirect: jest.fn(),
      } as unknown as Response;

      controller.createNote(
        { title: 'Titre Formulaire', content: 'Contenu Formulaire' },
        mockReq,
        mockRes,
      );

      expect(mockRes.redirect).toHaveBeenCalledWith('/');
    });

    it('devrait retourner du JSON si la requête est AJAX / JSON', () => {
      const mockReq = {
        xhr: true,
        headers: { accept: 'application/json' },
        is: () => true,
      } as unknown as Request;

      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      } as unknown as Response;

      controller.createNote(
        { title: 'Note JSON', content: 'Contenu JSON', color: 'sage' },
        mockReq,
        mockRes,
      );

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          note: expect.objectContaining({
            title: 'Note JSON',
            content: 'Contenu JSON',
            color: 'sage',
          }),
        }),
      );
    });
  });

  describe('updateNote', () => {
    it('devrait mettre à jour et rediriger pour un formulaire classique', () => {
      const firstNote = service.findAll()[0];
      const mockReq = {
        xhr: false,
        headers: {},
        is: () => false,
      } as unknown as Request;
      const mockRes = { redirect: jest.fn() } as unknown as Response;

      controller.updateNote(
        firstNote.id,
        { title: 'Nouveau Titre' },
        mockReq,
        mockRes,
      );

      expect(mockRes.redirect).toHaveBeenCalledWith('/');
      expect(service.findOne(firstNote.id)?.title).toBe('Nouveau Titre');
    });
  });

  describe('deleteNoteHtml', () => {
    it('devrait supprimer la note et rediriger vers /', () => {
      const firstNote = service.findAll()[0];
      const mockReq = {
        xhr: false,
        headers: {},
        is: () => false,
      } as unknown as Request;
      const mockRes = { redirect: jest.fn() } as unknown as Response;

      controller.deleteNoteHtml(firstNote.id, mockReq, mockRes);

      expect(mockRes.redirect).toHaveBeenCalledWith('/');
      expect(service.findOne(firstNote.id)).toBeUndefined();
    });
  });

  describe('API endpoints', () => {
    it('apiGetNotes devrait retourner la liste des notes en JSON', () => {
      const notes = controller.apiGetNotes();
      expect(Array.isArray(notes)).toBe(true);
      expect(notes.length).toBe(6);
    });

    it('apiGetNote devrait retourner une note par ID', () => {
      const firstNote = service.findAll()[0];
      const found = controller.apiGetNote(firstNote.id);
      expect(found).toBeDefined();
      expect(found?.id).toBe(firstNote.id);
    });

    it('apiDeleteNote devrait supprimer et retourner un accusé de réception', () => {
      const firstNote = service.findAll()[0];
      const response = controller.apiDeleteNote(firstNote.id);
      expect(response).toEqual({ success: true, id: firstNote.id });
      expect(service.findOne(firstNote.id)).toBeUndefined();
    });
  });
});
