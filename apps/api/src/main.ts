import { NestFactory } from "@nestjs/core";
import { StandardSchemaValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { IoAdapter } from "@nestjs/platform-socket.io";
import helmet from "helmet";
import { AppModule } from "./app.module.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // Standard OWASP response-header hygiene (REQUIREMENTS.md §6). Defaults are fine here — this
  // is a JSON API, not an HTML-rendering server, so helmet's CSP/HSTS/etc. defaults are safe
  // without the per-route tuning an HTML app would need.
  app.use(helmet());
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.enableCors({ origin: config.get<string>("WEB_ORIGIN"), credentials: true });
  app.useWebSocketAdapter(new IoAdapter(app));

  await app.listen(config.get<number>("PORT") ?? 3000);
}
await bootstrap();
