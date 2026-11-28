import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Configuration des assets statiques (CSS, JS, favicons)
  const publicPath = join(process.cwd(), 'public');
  app.useStaticAssets(publicPath);

  // Configuration du moteur de rendu EJS
  const viewsPath = join(process.cwd(), 'views');
  app.setBaseViewsDir(viewsPath);
  app.setViewEngine('ejs');

  // Validation globale des DTO
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`\n✨ NoteFlow est prêt sur http://localhost:${port}\n`);
}

void bootstrap();
