import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from './student.entity';

@Controller('students')
export class StudentsController {
  constructor(
    @InjectRepository(Student)
    private readonly studentRepo: Repository<Student>,
  ) {}

  @Post()
  async createStudent(
    @Body()
    body: {
      fullName?: string;
      email?: string;
      course?: string;
      notes?: string;
    },
  ) {
    if (!body.fullName || !body.email || !body.course) {
      throw new BadRequestException(
        'Campurile fullName, email si course sunt obligatorii.',
      );
    }

    const student = this.studentRepo.create({
      fullName: body.fullName.trim(),
      email: body.email.trim(),
      course: body.course.trim(),
      notes: body.notes ? body.notes.trim() : null,
    });

    return await this.studentRepo.save(student);
  }

  @Get()
  async getAllStudents() {
    return await this.studentRepo.find({
      order: { id: 'DESC' },
    });
  }
}
