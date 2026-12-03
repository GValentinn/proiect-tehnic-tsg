import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
  Delete,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs';
import * as path from 'path';
import PDFDocument = require('pdfkit');
import { IsNull, Not, Repository } from 'typeorm';
import { DocumentEntity } from './document.entity';
import { Student } from './student.entity';

const LOREM_IPSUM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.';

interface UploadedSignatureFile {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
}

function createPdfOnDisk(
  filePath: string,
  student: Student,
  signaturePath: string | null = null,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const pdf = new PDFDocument({ margin: 50 });
    const writeStream = fs.createWriteStream(filePath);

    pdf.pipe(writeStream);

    pdf.fontSize(20).text('Document Student', { align: 'center' });
    pdf.moveDown();

    pdf.fontSize(12);
    pdf.text(`Nume complet: ${student.fullName}`);
    pdf.text(`Email: ${student.email}`);
    pdf.text(`Curs: ${student.course}`);
    pdf.text(`Observatii: ${student.notes || '-'}`);
    pdf.text(`Data generarii: ${new Date().toLocaleDateString('ro-RO')}`);
    pdf.moveDown(2);

    pdf.fontSize(14).text('Continut document:', { underline: true });
    pdf.moveDown(0.5);
    pdf.fontSize(11).text(LOREM_IPSUM, { align: 'justify' });
    pdf.moveDown(2);

    pdf.fontSize(12).text('Semnatura student:');
    pdf.moveDown(0.5);
    if (signaturePath && fs.existsSync(signaturePath)) {
      pdf.image(signaturePath, { fit: [180, 80] });
    } else {
      pdf.fontSize(10).text('(Nesemnat inca)');
    }

    pdf.end();

    writeStream.on('finish', resolve);
    writeStream.on('error', reject);
  });
}

@Controller('documents')
export class DocumentsController {
  constructor(
    @InjectRepository(DocumentEntity)
    private readonly docRepo: Repository<DocumentEntity>,
    @InjectRepository(Student)
    private readonly studentRepo: Repository<Student>,
  ) {}

  @Get('signed')
  async getSignedDocuments() {
    return await this.docRepo.find({
      where: { signaturePath: Not(IsNull()) },
      relations: ['student'],
      order: { id: 'DESC' },
    });
  }

  @Post('generate/:studentId')
  async generateDocument(@Param('studentId') studentId: string) {
    const student = await this.studentRepo.findOneBy({
      id: Number(studentId),
    });

    if (!student) {
      throw new NotFoundException('Studentul nu a fost gasit.');
    }

    const folderPath = path.join('uploads', 'documents');
    fs.mkdirSync(folderPath, { recursive: true });

    const fileName = `document-${student.id}-${Date.now()}.pdf`;
    const filePath = path.join(folderPath, fileName);

    await createPdfOnDisk(filePath, student);

    const doc = this.docRepo.create({
      pdfPath: filePath,
      signaturePath: null,
      studentId: student.id,
      student,
    });

    return await this.docRepo.save(doc);
  }

  @Post(':id/signature')
  @UseInterceptors(FileInterceptor('signature'))
  async uploadSignature(
    @Param('id') id: string,
    @UploadedFile() file?: UploadedSignatureFile,
  ) {
    if (!file) {
      throw new BadRequestException('Selecteaza o imagine cu semnatura.');
    }

    const allowedTypes: Record<string, string> = {
      'image/png': '.png',
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
    };

    const ext = allowedTypes[file.mimetype];
    if (!ext) {
      throw new BadRequestException(
        'Imaginea trebuie sa fie in format PNG sau JPG.',
      );
    }

    const doc = await this.docRepo.findOne({
      where: { id: Number(id) },
      relations: ['student'],
    });

    if (!doc) {
      throw new NotFoundException('Documentul nu a fost gasit.');
    }

    const folderPath = path.join('uploads', 'signatures');
    fs.mkdirSync(folderPath, { recursive: true });

    const signatureFileName = `signature-${doc.id}-${Date.now()}${ext}`;
    const signaturePath = path.join(folderPath, signatureFileName);
    fs.writeFileSync(signaturePath, file.buffer);

    await createPdfOnDisk(doc.pdfPath, doc.student, signaturePath);

    doc.signaturePath = signaturePath;
    return await this.docRepo.save(doc);
  }

  @Get(':id/pdf')
  async getPdf(
    @Param('id') id: string,
    @Query('download') download?: string,
  ): Promise<StreamableFile> {
    const doc = await this.docRepo.findOneBy({ id: Number(id) });

    if (!doc || !fs.existsSync(doc.pdfPath)) {
      throw new NotFoundException('Documentul PDF nu a fost gasit.');
    }

    const dispositionType = download === 'true' ? 'attachment' : 'inline';
    const file = fs.createReadStream(path.resolve(doc.pdfPath));

    return new StreamableFile(file, {
      type: 'application/pdf',
      disposition: `${dispositionType}; filename="document-${doc.id}.pdf"`,
    });
  }

  @Delete(':id')
async deleteDocument(@Param('id') id: string) {
  const documentId = Number(id);

  if (!Number.isInteger(documentId) || documentId <= 0) {
    throw new BadRequestException('ID invalid.');
  }

  const doc = await this.docRepo.findOneBy({ id: documentId });

  if (!doc) {
    throw new NotFoundException('Documentul nu a fost gasit.');
  }

  await this.docRepo.remove(doc);

  for (const filePath of [doc.pdfPath, doc.signaturePath]) {
    if (!filePath) continue;

    try {
      await fs.promises.unlink(filePath);
    } catch (error) {
      // Fișierul poate lipsi deja; înregistrarea din baza de date a fost ștearsă.
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        console.error('Nu s-a putut sterge fisierul:', filePath, error);
      }
    }
  }

  return { message: 'Documentul a fost sters.' };
}


  @Get(':id/signature')
  async getSignature(@Param('id') id: string): Promise<StreamableFile> {
    const doc = await this.docRepo.findOneBy({ id: Number(id) });

    if (!doc || !doc.signaturePath || !fs.existsSync(doc.signaturePath)) {
      throw new NotFoundException('Semnatura nu a fost gasita.');
    }

    const ext = path.extname(doc.signaturePath).toLowerCase();
    const mimeType = ext === '.png' ? 'image/png' : 'image/jpeg';
    const file = fs.createReadStream(path.resolve(doc.signaturePath));

    return new StreamableFile(file, { type: mimeType });
  }
}
