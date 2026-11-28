import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { NotesService } from './notes.service';

describe('NotesService', () => {
  let service: NotesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NotesService],
    }).compile();

    service = module.get<NotesService>(NotesService);
    service.resetToInitial();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Affichage des notes (findAll)', () => {
    it('devrait retourner les 6 notes initiales de démonstration', () => {
      const notes = service.findAll();
      expect(notes).toBeDefined();
      expect(notes.length).toBe(6);
      expect(notes[0]).toHaveProperty('id');
      expect(notes[0]).toHaveProperty('title');
      expect(notes[0]).toHaveProperty('content');
      expect(notes[0]).toHaveProperty('color');
      expect(notes[0]).toHaveProperty('createdAt');
      expect(notes[0]).toHaveProperty('updatedAt');
    });

    it('devrait trier les notes par date de mise à jour décroissante', () => {
      const notes = service.findAll();
      for (let i = 0; i < notes.length - 1; i++) {
        expect(notes[i].updatedAt.getTime()).toBeGreaterThanOrEqual(
          notes[i + 1].updatedAt.getTime(),
        );
      }
    });
  });

  describe('Recherche de notes', () => {
    it('devrait trouver des notes par un mot-clé présent dans le titre', () => {
      const results = service.findAll('DevFest');
      expect(results.length).toBeGreaterThanOrEqual(1);
      expect(results.some((n) => n.title.includes('DevFest'))).toBe(true);
    });

    it('devrait trouver des notes par un mot-clé présent dans le contenu', () => {
      const results = service.findAll('GitHub Actions');
      expect(results.length).toBeGreaterThanOrEqual(1);
      expect(results[0].content).toContain('GitHub Actions');
    });

    it('devrait être insensible à la casse et aux espaces superflus', () => {
      const lower = service.findAll('devfest');
      const upper = service.findAll('  DEVFEST  ');
      expect(lower.length).toBe(upper.length);
      expect(lower.length).toBeGreaterThanOrEqual(1);
    });

    it('devrait retourner un tableau vide si aucun résultat ne correspond', () => {
      const results = service.findAll('mot_cle_inexistant_xyz_12345');
      expect(results).toEqual([]);
    });
  });

  describe('Création de note (create)', () => {
    it('devrait ajouter une nouvelle note en mémoire avec un ID unique', () => {
      const initialCount = service.findAll().length;
      const created = service.create({
        title: 'Nouvelle note de test',
        content: 'Contenu de la note de test',
        color: 'lavender',
      });

      expect(created).toBeDefined();
      expect(created.id).toBeDefined();
      expect(created.title).toBe('Nouvelle note de test');
      expect(created.content).toBe('Contenu de la note de test');
      expect(created.color).toBe('lavender');
      expect(created.createdAt).toBeInstanceOf(Date);
      expect(created.updatedAt).toBeInstanceOf(Date);

      const afterCount = service.findAll().length;
      expect(afterCount).toBe(initialCount + 1);

      // La nouvelle note doit être trouvée par findOne
      const found = service.findOne(created.id);
      expect(found).toBeDefined();
      expect(found?.title).toBe('Nouvelle note de test');
    });

    it('devrait appliquer la couleur par défaut si elle n’est pas spécifiée', () => {
      const created = service.create({
        title: 'Sans couleur',
        content: 'Contenu sans couleur spécifique',
      });
      expect(created.color).toBe('default');
    });
  });

  describe('Modification de note (update)', () => {
    it('devrait modifier les propriétés spécifiées d’une note existante', () => {
      const original = service.findAll()[0];
      const updated = service.update(original.id, {
        title: 'Titre mis à jour',
        content: 'Nouveau contenu',
        color: 'sky',
      });

      expect(updated.id).toBe(original.id);
      expect(updated.title).toBe('Titre mis à jour');
      expect(updated.content).toBe('Nouveau contenu');
      expect(updated.color).toBe('sky');
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(
        original.createdAt.getTime(),
      );
    });

    it('devrait lever une NotFoundException si la note n’existe pas', () => {
      expect(() =>
        service.update('note-inexistante-999', {
          title: 'Test',
        }),
      ).toThrow(NotFoundException);
    });
  });

  describe('Suppression de note (remove)', () => {
    it('devrait supprimer la note en mémoire', () => {
      const target = service.findAll()[0];
      const initialCount = service.findAll().length;

      const success = service.remove(target.id);
      expect(success).toBe(true);

      const afterCount = service.findAll().length;
      expect(afterCount).toBe(initialCount - 1);
      expect(service.findOne(target.id)).toBeUndefined();
    });

    it('devrait lever une NotFoundException si la note à supprimer n’existe pas', () => {
      expect(() => service.remove('note-inconnue-xyz')).toThrow(
        NotFoundException,
      );
    });
  });
});
