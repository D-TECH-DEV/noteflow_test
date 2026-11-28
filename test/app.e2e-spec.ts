import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { join } from 'path';
import { AppModule } from '../src/app.module';

describe('NoteFlow (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();

    (app as NestExpressApplication).useStaticAssets(
      join(process.cwd(), 'public'),
    );
    (app as NestExpressApplication).setBaseViewsDir(
      join(process.cwd(), 'views'),
    );
    (app as NestExpressApplication).setViewEngine('ejs');

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Affichage de la page principale (GET /)', () => {
    it('devrait retourner le code HTTP 200 et afficher NoteFlow en HTML', async () => {
      const response = await request(app.getHttpServer()).get('/').expect(200);

      expect(response.text).toContain('NoteFlow');
      expect(response.text).toContain('Préparation de la démo DevFest');
      expect(response.text).toContain('Nouvelle note');
    });

    it('devrait filtrer les notes avec le paramètre de recherche ?q=DevFest', async () => {
      const response = await request(app.getHttpServer())
        .get('/?q=DevFest')
        .expect(200);

      expect(response.text).toContain('Préparation de la démo DevFest');
    });

    it('devrait afficher l’état vide si aucun résultat ne correspond', async () => {
      const response = await request(app.getHttpServer())
        .get('/?q=terme_completement_inconnu_xyz')
        .expect(200);

      expect(response.text).toContain('Aucune note trouvée');
    });
  });

  describe('Création de note (POST /notes)', () => {
    it('devrait créer une note et rediriger vers / via un formulaire HTML', async () => {
      await request(app.getHttpServer())
        .post('/notes')
        .type('form')
        .send({
          title: 'Note E2E Formulaire',
          content: 'Contenu test E2E depuis un formulaire HTML',
          color: 'lavender',
        })
        .expect(302)
        .expect('Location', '/');

      // Vérifier que la note apparaît sur la page
      const page = await request(app.getHttpServer()).get('/').expect(200);
      expect(page.text).toContain('Note E2E Formulaire');
    });

    it('devrait rejeter une note avec un titre vide (Validation 400)', async () => {
      await request(app.getHttpServer())
        .post('/notes')
        .send({
          title: '',
          content: 'Contenu valide',
        })
        .expect(400);
    });

    it('devrait créer une note et renvoyer du JSON pour une requête API', async () => {
      const response = await request(app.getHttpServer())
        .post('/notes')
        .set('Accept', 'application/json')
        .send({
          title: 'Note via API JSON',
          content: 'Contenu via API JSON',
          color: 'sage',
        })
        .expect(201);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body.note).toHaveProperty('id');
      expect(response.body.note.title).toBe('Note via API JSON');
    });
  });

  describe('Modification de note (POST /notes/:id)', () => {
    it('devrait modifier la note et rediriger vers /', async () => {
      // 1. Récupérer les notes actuelles
      const listRes = await request(app.getHttpServer())
        .get('/api/notes')
        .expect(200);

      const targetNote = listRes.body[0];

      // 2. Modifier la note
      await request(app.getHttpServer())
        .post(`/notes/${targetNote.id}`)
        .type('form')
        .send({
          title: 'Titre Modifié E2E',
          content: 'Nouveau contenu modifié E2E',
          color: 'rose',
        })
        .expect(302)
        .expect('Location', '/');

      // 3. Vérifier la mise à jour
      const checkRes = await request(app.getHttpServer())
        .get(`/api/notes/${targetNote.id}`)
        .expect(200);

      expect(checkRes.body.title).toBe('Titre Modifié E2E');
      expect(checkRes.body.color).toBe('rose');
    });
  });

  describe('Suppression de note (POST /notes/:id/delete)', () => {
    it('devrait supprimer la note et rediriger vers /', async () => {
      // 1. Créer une note dédiée à la suppression
      const createRes = await request(app.getHttpServer())
        .post('/notes')
        .set('Accept', 'application/json')
        .send({
          title: 'Note à supprimer',
          content: 'Ce contenu sera supprimé',
        })
        .expect(201);

      const noteId = createRes.body.note.id;

      // 2. Supprimer la note
      await request(app.getHttpServer())
        .post(`/notes/${noteId}/delete`)
        .expect(302)
        .expect('Location', '/');

      // 3. Vérifier que la note a disparu
      await request(app.getHttpServer())
        .get(`/api/notes/${noteId}`)
        .expect(200)
        .expect('');
    });
  });
});
