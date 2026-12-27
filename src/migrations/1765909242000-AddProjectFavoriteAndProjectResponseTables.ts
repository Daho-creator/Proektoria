import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProjectFavoriteAndProjectResponseTables1765909242000
  implements MigrationInterface
{
  name = 'AddProjectFavoriteAndProjectResponseTables1765909242000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Создание таблицы project_favorite
    await queryRunner.query(
      `CREATE TABLE "project_favorite" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "userId" uuid,
        "projectId" uuid,
        CONSTRAINT "PK_project_favorite_id" PRIMARY KEY ("id")
      )`,
    );

    // Создание таблицы project_response
    await queryRunner.query(
      `CREATE TABLE "project_response" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "message" text,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "userId" uuid,
        "projectId" uuid,
        CONSTRAINT "PK_project_response_id" PRIMARY KEY ("id")
      )`,
    );

    // Добавление внешних ключей для project_favorite
    await queryRunner.query(
      `ALTER TABLE "project_favorite" 
       ADD CONSTRAINT "FK_project_favorite_userId" 
       FOREIGN KEY ("userId") REFERENCES "user"("id") 
       ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    await queryRunner.query(
      `ALTER TABLE "project_favorite" 
       ADD CONSTRAINT "FK_project_favorite_projectId" 
       FOREIGN KEY ("projectId") REFERENCES "project"("id") 
       ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    // Добавление внешних ключей для project_response
    await queryRunner.query(
      `ALTER TABLE "project_response" 
       ADD CONSTRAINT "FK_project_response_userId" 
       FOREIGN KEY ("userId") REFERENCES "user"("id") 
       ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    await queryRunner.query(
      `ALTER TABLE "project_response" 
       ADD CONSTRAINT "FK_project_response_projectId" 
       FOREIGN KEY ("projectId") REFERENCES "project"("id") 
       ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    // Добавление уникального индекса для project_favorite (один пользователь не может добавить один проект дважды)
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_project_favorite_user_project" 
       ON "project_favorite" ("userId", "projectId")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Удаление индекса
    await queryRunner.query(`DROP INDEX "UQ_project_favorite_user_project"`);

    // Удаление внешних ключей для project_response
    await queryRunner.query(
      `ALTER TABLE "project_response" DROP CONSTRAINT "FK_project_response_projectId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_response" DROP CONSTRAINT "FK_project_response_userId"`,
    );

    // Удаление внешних ключей для project_favorite
    await queryRunner.query(
      `ALTER TABLE "project_favorite" DROP CONSTRAINT "FK_project_favorite_projectId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "project_favorite" DROP CONSTRAINT "FK_project_favorite_userId"`,
    );

    // Удаление таблиц
    await queryRunner.query(`DROP TABLE "project_response"`);
    await queryRunner.query(`DROP TABLE "project_favorite"`);
  }
}

