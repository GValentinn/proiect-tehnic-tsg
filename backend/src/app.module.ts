import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { DocumentEntity } from './document.entity';
import { DocumentsController } from './documents.controller';
import { Student } from './student.entity';
import { StudentsController } from './students.controller';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'postgres',
      database: 'students_db',
      entities: [Student, DocumentEntity],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([Student, DocumentEntity]),
  ],
  controllers: [AppController, StudentsController, DocumentsController],
})
export class AppModule {}
